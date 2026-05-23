import AsyncStorage from "@react-native-async-storage/async-storage";

const AUTH_USERS_KEY = "AUTH_USERS";
const AUTH_TOKEN_KEY = "token";
const AUTH_CURRENT_USER_KEY = "AUTH_CURRENT_USER";

type User = {
  name?: string;
  email: string;
  password: string;
};

const getStoredUsers = async (): Promise<User[]> => {
  const data = await AsyncStorage.getItem(AUTH_USERS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveUsers = async (users: User[]) => {
  await AsyncStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
};

export const registerUser = async (payload: User) => {
  const users = await getStoredUsers();
  const exists = users.some((user) => user.email === payload.email);

  if (exists) {
    throw {
      response: {
        data: {
          message: "This email is already registered.",
        },
      },
    };
  }

  users.push(payload);
  await saveUsers(users);

  return {
    data: {
      message: "Account created successfully.",
    },
  };
};

export const loginUser = async (payload: {
  email: string;
  password: string;
}) => {
  const users = await getStoredUsers();
  const user = users.find(
    (stored) =>
      stored.email === payload.email && stored.password === payload.password,
  );

  if (!user) {
    throw {
      response: {
        data: {
          message: "Invalid email or password.",
        },
      },
    };
  }

  const token = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
  await AsyncStorage.setItem(AUTH_CURRENT_USER_KEY, user.email);

  return {
    data: {
      access_token: token,
    },
  };
};

export const getAuthToken = async () => {
  return AsyncStorage.getItem(AUTH_TOKEN_KEY);
};

export const getCurrentUserEmail = async () => {
  return AsyncStorage.getItem(AUTH_CURRENT_USER_KEY);
};

export const isLoggedIn = async () => {
  const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
  const email = await AsyncStorage.getItem(AUTH_CURRENT_USER_KEY);

  if (!token || !email) {
    return false;
  }

  const users = await getStoredUsers();
  return users.some((user) => user.email === email);
};

export const logoutUser = async () => {
  await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
  await AsyncStorage.removeItem(AUTH_CURRENT_USER_KEY);
};
