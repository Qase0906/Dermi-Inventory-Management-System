import React, { useState } from 'react'
import { signUp } from '../lib/auth';
import { Link } from 'react-router';
import { FiInfo } from 'react-icons/fi';

const SignUpPage = () => {

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false)
  const [success, setSuccess] = useState("")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")  
  const [role, setRole] = useState("")
  


  const handleSubmit = async(e) => {

    e.preventDefault();

    setIsLoading(true)
    
    try {
      
      const {data} = await signUp(email, password, role, username)
      console.log(data)
      setSuccess(true)
      console.log("Successfully Signed Up")
      
    } catch (error) {
      setError(error)
      console.log("Error signing up:",error)
    }finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <div className='w-md shadow-lg p-4 mx-auto rounded-lg'>
        <form onSubmit={handleSubmit}>
          <div className='flex flex-col gap-2 '>
            {/* username */}
            <div>
              <label className='block text-base text-gray-600 py-2'>username</label>
              <input 
                className='w-full border border-gray-200 py-2 px-4 rounded-lg'
                type="text"                 
                value={username}
                onChange={(e)=> setUsername(e.target.value)}
              />
            </div>

            {/* Email */}
            <div>
              <label  className='block text-base text-gray-600 py-2'>email</label>
              <input
                className='w-full border border-gray-200 py-2 px-4 rounded-lg' 
                type="email"                  
                value={email}
                onChange={(e)=> setEmail(e.target.value)}
              />
            </div>

            {/* Password */}
            <div>
              <label  className='block text-base text-gray-600 py-2'>password</label>
              <input
                className='w-full border border-gray-200 py-2 px-4 rounded-lg text-gray-600' 
                type="password"                 
                value={password}
                onChange={(e)=> setPassword(e.target.value)} 
              />
            </div>

            {/* Role */}
            <div>
              <label  className='block text-base text-gray-600 py-2'>role</label>
              <input 
                className='w-full border border-gray-200 py-2 px-4 rounded-lg'
                type="text"                 
                value={role}
                onChange={(e)=> setRole(e.target.value)} 
              />
            </div>

            <button className='bg-orange-600 mt-2 text-white p-2 cursor-pointer rounded-lg'>Sign Up</button>

            <div className="py-2">
              <p className="flex  items-center text-sm space-x-1">
                <FiInfo/>
                <span>have an account</span>
                <Link 
                  to='/signin'
                  className="text-orange-500"
                >
                  Sign In
                </Link>
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SignUpPage