const USER_ROLE_TYPE = [1, 2, 3, 4]; // "Buyer"  "Owner",  "superAdmin"  "subAdmin"
const VALID_GENDER = [1, 2]; //   "Male",  "Female"
const VALID_STATUS = [0, 1];
const CMS_TYPES = [1, 2, 3]; // 0 = aboutUs, 1= term & condition And 2=privacy & policies 

//--filter params to be used globally--//
const DEFAULT_FILTER_PARAMS = { isDeleted: 0 };

export {
  USER_ROLE_TYPE,
  VALID_GENDER,
  VALID_STATUS,
  DEFAULT_FILTER_PARAMS,
  CMS_TYPES,
};
