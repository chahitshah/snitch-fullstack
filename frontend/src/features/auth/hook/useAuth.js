import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { clearUser, setUser } from "../state/auth.slice.js";
import { register, login, logout as logoutAPI, getProfile as getProfileAPI, updateProfile as updateProfileAPI } from "../services/auth.api.js";

export const useAuth = () =>{
    const dispatch = useDispatch();
    async function handleRegister({email,password,fullname,contact,isSeller=false})
    {
        const data = await register({email,password,fullname,contact,isSeller})

        dispatch(setUser(data.user))
    }

    async function handleLogin({email,contact,password})
    {
        const data = await login({email,contact,password})

        dispatch(setUser(data.user))
    }

    const handleLogout = useCallback(async () => {
        await logoutAPI()
        dispatch(clearUser())
    }, [dispatch])

    const getProfile = useCallback(async () => {
        const data = await getProfileAPI()

        dispatch(setUser(data.user))
        return data.user
    }, [dispatch])

    const updateProfile = useCallback(async (profile) => {
        const data = await updateProfileAPI(profile)

        dispatch(setUser(data.user))
        return data.user
    }, [dispatch])

    return {handleRegister,handleLogin,handleLogout,getProfile,updateProfile}


}