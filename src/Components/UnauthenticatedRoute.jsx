import React from 'react'
import { useAuth } from '../AuthContext/AuthContex'
import { Navigate } from 'react-router'



const UnauthenticatedRoute = ({children}) => {

    const {isLoading, isLoggedIn, profile} = useAuth()

    if (isLoading || (isLoggedIn && !profile)) {
        return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full b-12 h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
        </div>
        );
    }

    
    if(isLoggedIn && profile){
        if(profile.role === 'admin'){
            return <Navigate to='/admindashboard' replace />
        }else if(profile.role === 'storekeeper'){
            return <Navigate to='/storekeeperdashboard' replace />
        }else {
            return <Navigate to='/cashierdashboard' replace />
        }
    }

  return children
}

export default UnauthenticatedRoute