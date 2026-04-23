import axiosClient from "./axiosClient";

const AUTH_BASE_PATH = "/auth";

const extractErrorMessage = (error, fallbackMessage) => {
    const responseData = error?.response?.data;

    if (typeof responseData === "string" && responseData.trim()) {
        return responseData;
    }

    if (responseData?.error) {
        return responseData.error;
    }

    if (responseData?.message) {
        return responseData.message;
    }

    return fallbackMessage;
};

const postAuthRequest = async (endpoint, payload, fallbackMessage) => {
    try {
        const { data } = await axiosClient.post(`${AUTH_BASE_PATH}${endpoint}`, payload);
        return data;
    } catch (error) {
        throw new Error(extractErrorMessage(error, fallbackMessage));
    }
};

export const registerUser = async (payload) =>
    postAuthRequest("/register", payload, "Registration failed. Please try again.");

export const loginUser = async (payload) =>
    postAuthRequest("/login", payload, "Login failed. Please check your credentials.");