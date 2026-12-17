import { Account } from "../model/account.model.js";
import mongoose from "mongoose"
export const createAccount = async (req, res) => {
  try {
    const user = req.user;
    // check already that user has an account or not
    let account = await Account.findOne({ userId: req.user._id });
    if (account) {
      return res
        .status(400)
        .json({ message: "Account already exist!", status: true });
    }
    if (user.systemUser) {
      account = await Account.create({
        userId: user._id,
        status: "ACTIVE",
        type: "SYSTEM",
      });
    } else {
      account = await Account.create({
        userId: user._id,
        status: "ACTIVE",
        type: "MEMBER",
      });
    }
    return res.status(201).json({
      message: "Account created Successfully.",
      account,
      status: true,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "Internal server error",
      success: false,
    });
  }
};
export const getMyBalance = async (req, res) => {
  try {
    //found account first is exist
    const account = await Account.findOne({ userId: req.user._id });
    if (!account) {
      return res.status(400).json({ message: "Account not found!" });
    }
    const balance = await account.getBalance();
    return res.status(200).json({
      message: `Your Acount balance is ${balance} ${account.currency}`,
      balance,
      success: true,
    });
  } catch (error) {
    return res.status(500).json({
      message: `${error.message}` || "Internal Server Error",
      success: false,
    });
  }
};

//--------------------- ADMIN Conrtollers ----------------------

export const displayAllAccounts = async (req, res) => {
  try {
    const account_status = req.query.account_status;
    const account_type = req.query.account_type;
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;
    // only filter on the values that were sent
    const match = {};
    if (account_type) match.type = account_type;
    if (account_status) match.status = account_status;

    const result = await Account.aggregate([
      { $match: match },
      { $sort: { createdAt: -1 } },
      {
        $facet: {
          accounts: [
            { $skip: skip },
            { $limit: limit },
            // sum this account's ledger entries
            {
              $lookup: {
                from: "ledgers",
                let: { accId: "$_id" },
                pipeline: [
                  { $match: { $expr: { $eq: ["$accountId", "$$accId"] } } },
                  {
                    $group: {
                      _id: null,
                      totalCredit: {
                        $sum: {
                          $cond: [{ $eq: ["$type", "CREDIT"] }, "$amount", 0],
                        },
                      },
                      totalDebit: {
                        $sum: {
                          $cond: [{ $eq: ["$type", "DEBIT"] }, "$amount", 0],
                        },
                      },
                      totalTransactions: { $sum: 1 },
                      // count of entries per type (1 per entry, not the amount)
                      creditCount: {
                        $sum: { $cond: [{ $eq: ["$type", "CREDIT"] }, 1, 0] },
                      },
                      debitCount: {
                        $sum: { $cond: [{ $eq: ["$type", "DEBIT"] }, 1, 0] },
                      },
                    },
                  },
                ],
                as: "ledgerSummary",
              },
            },
            // accounts with no ledger entries get 0
            {
              $addFields: {
                totalCredit: {
                  $ifNull: [{ $first: "$ledgerSummary.totalCredit" }, 0],
                },
                totalDebit: {
                  $ifNull: [{ $first: "$ledgerSummary.totalDebit" }, 0],
                },
                totalTransactions: {
                  $ifNull: [{ $first: "$ledgerSummary.totalTransactions" }, 0],
                },
                creditCount: {
                  $ifNull: [{ $first: "$ledgerSummary.creditCount" }, 0],
                },
                debitCount: {
                  $ifNull: [{ $first: "$ledgerSummary.debitCount" }, 0],
                },
              },
            },
            {
              $addFields: {
                balance: { $subtract: ["$totalCredit", "$totalDebit"] },
              },
            },
            { $project: { ledgerSummary: 0 } },
          ],
          total: [{ $count: "count" }],
        },
      },
    ]);
    console.log(JSON.stringify(result, null, 2));
    const accounts = result[0].accounts;
    const totalAccounts = result[0].total[0]?.count || 0;

    if (accounts.length < 1) {
      return res
        .status(400)
        .json({ message: "No active account listed.", success: false });
    }
    return res.status(200).json({
      message: `${account_type} ${accounts.length > 1 ? "Accounts" : "Account"} with STATUS : ${account_status}`,
      accounts,
      totalAccounts,
      page,
      limit,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: error.message || "Sever Error", success: "false" });
  }
};
export const memberAccDetail = async (req, res) => {
  try {
    const memberId = req.query.memID;
    if (!memberId) {
      return res
        .status(400)
        .json({
          message: "Not a valid member. Please check it again.",
          success: false,
        });
    }
    //found acc
    // const account = await Account.findById(memberId.toString())
    const match = {};
    match.userId = new mongoose.Types.ObjectId(memberId);
    console.log("MATCH : ", match);
    //first found accountb
    const account = await Account.aggregate([
      {
        $match:match
      },
      {
        $limit:1
      }
    ]);

    console.log("Account : ", account);
    if (account.length<1) {
      return res
        .status(400)
        .json({ message: "Account not found", success: false });
    }
    // const balance = await account.getBalance()
    return res
      .status(200)
      .json({ message: "Balance fetch successfully", account, success: true });
  } catch (error) {
    return res
      .status(500)
      .json({
        message: error.message || "Internal Server error",
        success: false,
      });
  }
};
