import { Account } from "../model/account.model.js";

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
