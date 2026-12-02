import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { clearUser, setInitialized, setUser } from "../state/auth.slice.js";
import { register, login, logout as logoutAPI, getProfile as getProfileAPI, updateProfile as updateProfileAPI,setPassword , getMe as getMeAPI} from "../services/auth.api.js";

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
        return data.user
    }

    async function handleSetPassword({ password })
    {
        return await setPassword(password);
    }

    const handleGetMe = useCallback(async () => {
        try{
            const data = await getMeAPI()
            dispatch(setUser(data.user));
        }catch
        {
            dispatch(clearUser())
        }finally{
            dispatch(setInitialized())
        }
    }, [dispatch]);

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

    return {handleRegister,handleLogin,handleSetPassword,handleLogout,getProfile,updateProfile,handleGetMe}


}
