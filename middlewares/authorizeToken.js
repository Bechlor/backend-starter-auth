export const authorizeUser = async (req, res, next) => {
  const { role } = req.loggedInUser;
  if (role === 1) {
    return next();
  } else {
    return res
      .status(401)
      .json({ status: 0, message: "unauthorized", data: null, count: 0 });
  }
};

export const authorizeOwner = async (req, res, next) => {
  const { role } = req.loggedInUser;
  if (role === 2) {
    return next();
  } else {
    return res
      .status(401)
      .json({ status: 0, message: "unauthorized", data: null, count: 0 });
  }
};

export const authorizeAdmin = async (req, res, next) => {
  const { role } = req.user;
  if (role === 3) {
    return next();
  } else {
    return res.status(401).json({
      status: 0,
      message: "Unauthorized access",
      data: null,
      count: 0,
    });
  }
};