import auth from '@react-native-firebase/auth';

export const registerUser = async (email, password) => {
  const { user } = await auth().createUserWithEmailAndPassword(email, password);
  return user;
};

export const loginUser = async (email, password) => {
  await auth().signInWithEmailAndPassword(email, password);
};