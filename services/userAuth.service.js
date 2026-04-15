import User from "../models/userModel.js"

//--insert user in db--//
export const insertUser = async (data) => {
  return await User.create(data);
};

//--check user exits--//
export const checkUserExists = async (searchQuery) => {
  return await User.findOne(searchQuery);
};

//--find user details--//
export const findUser = async (matchQuery, select) => {
  return await User.findOne(matchQuery).select(select).lean();
};

//--update user details--//
export const updateUser = async (matchQuery, dataToUpdate) => {
  return await User.updateOne(matchQuery, { $set: dataToUpdate });
};

//--find user details by id--//
export const findById = async (id, select) => {
  return await User.findById(id).select(select).lean();
};

//--find user details by id--//
export const findByIdAndUpdate = async (id, dataToUpdate) => {
  return await User.findByIdAndUpdate(
    id,
    { $set: dataToUpdate },
    { new: true }
  );
};
