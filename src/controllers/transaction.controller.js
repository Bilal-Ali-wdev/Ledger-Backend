import { Account } from "../model/account.model.js";
import { Ledger } from "../model/ledger.schema.js";
import { Transaction } from "../model/transactions.model.js";

import mongoose from "mongoose";
import { sendEmails } from "../utils/sendEmail.js";

export const createTranscations = async (req, res) => {
  let session;
  try {
    console.log(req.user._id.toString());
    
    if(!req.user._id){
      return res.status(401).json({message:"Unuthorized!"})
  }
    const { to_account, amount, idempotent_key } = req.body;
    const [fromAccount, toAccount] = await Promise.all([
      Account.findOne({userId:req.user._id.toString()}),
      Account.findById(to_account),
    ]);
    if (!fromAccount) {
      return res
        .status(400)
        .json({ message: "Account Validation failed . Refresh Again" });
    }
    if (!toAccount) {
      return res.status(400).json({ message: "Reciever Account not found ." });
    }
    console.log("idempotent_key : ",idempotent_key)
    //if we get boht account
    // so next validate idempotent key
    const isTransactionAlreadyExist = await Transaction.findOne({
      idempotencyKey: idempotent_key,
    });
    if (isTransactionAlreadyExist) {
      if (isTransactionAlreadyExist.status === "COMPLETED") {
        return res
          .status(200)
          .json({ message: "Transaction completed Successfully." });
      }
      if (isTransactionAlreadyExist.status === "PENDING") {
        return res
          .status(200)
          .json({ message: "Tansaction Already in progress." });
      }
      if (isTransactionAlreadyExist.status === "FAILED") {
        return res
          .status(200)
          .json({ message: "Tansaction progressing failed." });
      }
      if (isTransactionAlreadyExist.status === "REVERSED") {
        return res
          .status(400)
          .json({ message: "Tansaction was reversed please try again." });
      }
    }
    //now check account status of to and from account
    if (fromAccount.status !== "ACTIVE" || toAccount.status !== "ACTIVE") {
      return res.status(400).json({
        message:
          "Boht To and From account needed to be Active, Please contact support the bank@ledger.bilal.co",
      });
    }
    //drive sender account balance
    const balance = await fromAccount.getBalance();
    if (balance < amount) {
      return res.status(400).json({
        message: `Insufficient Balance , Current balance is ${balance} and requested amount is ${amount}`,
      });
    }
    //create transactions
    //create session
    session = await mongoose.startSession();
    session.startTransaction();

    // pass docs as an array so { session } is read as options, not as a second document
    const [transaction] = await Transaction.create(
      [
        {
          fromAccount: fromAccount._id,
          toAccount: to_account,
          amount,
          idempotencyKey: idempotent_key,
          status: "PENDING",
        },
      ],
      { session },
    );

    //now create debit for from_account
    await Ledger.create(
      [
        {
          accountId: fromAccount._id,
          transactionId: transaction._id,
          type: "DEBIT",
          amount,
        },
      ],
      { session },
    );
    //now create credit for To Account
    await Ledger.create(
      [
        {
          accountId: to_account,
          transactionId: transaction._id,
          type: "CREDIT",
          amount,
        },
      ],
      { session },
    );

    // after done all things just complete status of transaction
    transaction.status = "COMPLETED";
    await transaction.save({ session });

    //commit and end session
    await session.commitTransaction();
    session.endSession();

    //after deducting amount , just send email to boht accounts that boht ammount credit and debit
    await sendEmails({
      to: req.user.email,
      Subject: "DEBIT Amount",
      html: `<h1>You Transfer this amount : ${amount}</h1>`,
    });
    //    await sendEmails({
    //     to:"",
    //     Subject:"CREDIT Amount",
    //     html:`You Recieved this amount : ${amount}`
    //    })
    return res
      .status(201)
      .json({ message: "Transaction created successfully", transaction });
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }
    session?.endSession();
    return res
      .status(500)
      .json({ message: error.message || "internal server error" });
  }
};

export const createInitialFundTransactions = async (req, res) => {
  let session;
  try {
    const { to_account, amount, idempotent_key } = req.body;
    if (!to_account || !amount || !idempotent_key) {
      return res.status(400).json({ message: "All fields are required." });
    }
    const toUserAccount = await Account.findOne({
      _id: to_account,
    });
    if (!toUserAccount) {
      return res.status(400).json({ message: "Reciever Account not exist." });
    }

    //fetch system account
    const systemAccount = await Account.findOne({
      type: "SYSTEM",
      userId: req.user._id.toString(),
    });
    if (!systemAccount) {
      return res
        .status(404)
        .json({ message: "System user account not found." });
    }
    const isTransactionAlreadyExist = await Transaction.findOne({
      idempotencyKey: idempotent_key,
    });
    if (isTransactionAlreadyExist) {
      if (isTransactionAlreadyExist.status === "COMPLETED") {
        return res
          .status(200)
          .json({ message: "Transaction completed Successfully." });
      }
      if (isTransactionAlreadyExist.status === "PENDING") {
        return res
          .status(200)
          .json({ message: "Tansaction Already in progress." });
      }
      if (isTransactionAlreadyExist.status === "FAILED") {
        return res
          .status(200)
          .json({ message: "Tansaction progressing failed." });
      }
      if (isTransactionAlreadyExist.status === "REVERSED") {
        return res
          .status(400)
          .json({ message: "Tansaction was reversed please try again." });
      }
    }
    //create ACID session
    session = await mongoose.startSession();
    session.startTransaction();

    //create transaction model
    // pass docs as an array so { session } is read as options, not as a second document
    const [transaction] = await Transaction.create(
      [
        {
          fromAccount: systemAccount._id,
          toAccount: toUserAccount._id,
          idempotencyKey: idempotent_key,
          status: "PENDING",
          amount,
        },
      ],
      { session },
    );

    //now create debit for from_account
    await Ledger.create(
      [
        {
          accountId: systemAccount._id,
          transactionId: transaction._id,
          type: "DEBIT",
          amount,
        },
      ],
      { session },
    );
    //now create credit for To Account
    await Ledger.create(
      [
        {
          accountId: toUserAccount._id,
          transactionId: transaction._id,
          type: "CREDIT",
          amount,
        },
      ],
      { session },
    );
    // after done all things just complete status of transaction
    transaction.status = "COMPLETED";
    await transaction.save({ session });

    //commit and end session
    await session.commitTransaction();
    session.endSession();
    return res.status(201).json({
      message: "Successfully credit ammount from system account.",
      transaction,
      success: true,
    });
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }
    session?.endSession();
    return res
      .status(500)
      .json({ message: error.message || "Internal Server error" });
  }
};
