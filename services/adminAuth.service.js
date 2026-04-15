import adminModel from "../models/adminAuth.js";

//--check user exits--//
export const checkUserExists = async (searchQuery) => {
  return await adminModel.findOne(searchQuery);
};

//--find user details--//
export const findUser = async (matchQuery, select) => {
  return await adminModel.findOne(matchQuery).select(select).lean();
};

//--update user details--//
export const updateUser = async (matchQuery, dataToUpdate) => {
  return await adminModel.updateOne(matchQuery, { $set: dataToUpdate });
};

//--find user details by id--//
export const findById = async (id, select) => {
  return await adminModel.findById(id).select(select).lean();
};

//--find user details by id--//
export const findByIdAndUpdate = async (id, dataToUpdate) => {
  return await adminModel.findByIdAndUpdate(
    id,
    { $set: dataToUpdate },
    { new: true }
  );
};
