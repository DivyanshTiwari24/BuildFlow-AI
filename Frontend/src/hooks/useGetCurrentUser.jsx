import { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { setUser } from "../redux/userSlice";
import { serverUrl } from "../App";

export default function useGetCurrentUser() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const result = await axios.get(`${serverUrl}/api/user/me`, {
          withCredentials: true,
        });
        dispatch(setUser(result.data));
      } catch (error) {
        console.error("Get current user error:", error);
        dispatch(setUser(null));
      } finally {
        setLoading(false);
      }
    };
    getCurrentUser();
  }, [dispatch]);

  return loading;
}
