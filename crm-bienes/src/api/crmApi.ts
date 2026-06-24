import axios from 'axios'
import { useAuthStore } from '../store/auth.store'

const crmApi = axios.create({
    baseURL: 'http://localhost:3000/api',
    headers: {
        'Content-Type': 'application/json',
    }
})

// Interceptor para agregar el token JWT de Zustand automáticamente a todas las peticiones
crmApi.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

export default crmApi
