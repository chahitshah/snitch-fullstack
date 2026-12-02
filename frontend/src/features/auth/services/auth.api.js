import axios from "axios"

const api = axios.create({
    baseURL:"/api/auth",
    withCredentials:true
})

const userApi = axios.create({
    baseURL:"/api/users",
    withCredentials:true
})

export async function register({email,password,fullname,contact,isSeller})
{
    const response = await api.post("/register",{
        email,password,fullname,contact,isSeller
    })

    return response.data
}

export async function login({email,contact,password})
{
    const response = await api.post("/login",{
        email,contact,password
    })

    return response.data
}

export async function logout()
{
    const response = await api.post("/logout")

    return response.data
}

export async function getProfile()
{
    const response = await userApi.get("/profile")

    return response.data


}

export async function setPassword(password)
{
    const response = await api.post("/set-password",{password})

    return response.data
}

export async function updateProfile(profile)
{
    const response = await userApi.patch("/profile", profile)

    return response.data
}

export async function getMe()
{
    const response = await userApi.get("/getMe")

    return response.data 
}
