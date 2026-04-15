//success responses//
const responseMessage = (title, lang) => {
  const messages = {
    user_exists_same_email: {
      en: "User already exists with this emailId.Please login",
    },
    token_not_found_header: {
      en: `Token not found in request header`,
    },
    otp_expired: {
      en: `Otp expired`,
    },
    success_send_otp_email: {
      en: `Successfully sent otp to your email`,
    },
    success_ver_otp: {
      en: `Successfully verified otp`,
    },
    invalid_token_jwt: {
      en: `Invalid jwt token`,
    },
    invalid_emailId: {
      en: `Invalid email`,
    },
    invalid_password: {
      en: `Invalid password`,
    },
    success_update_password: {
      en: `Password updated successfully`,
    },
    success_logged_out: {
      en: `Successfully logged out`,
    },
    success_deleted_account: {
      en: `Successfully deleted account`,
    },
    acc_deleted: {
      en: `User not found.Please signup`,
    },
  };

  if (!messages[title]) {
    // return messages["success"][lang];
    return false;
  } else {
    return messages[title][lang];
  }
};

export { responseMessage };
