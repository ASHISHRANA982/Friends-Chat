import React, { useEffect, useState } from 'react'
import './style/login.css'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useDispatch, useSelector } from 'react-redux'
import { loginUser, clearMessage } from '../../api-calls/auth/registerSlice'
import { loginSuccess } from '../../api-calls/auth/authSlice'
import { MdPerson2, MdPassword } from "react-icons/md"
import { toast } from "sonner"
import { FaEye, FaEyeSlash } from "react-icons/fa"
import { toastStyles } from '../../components/common/toastStyles'
import { clearProfileMessage ,userProfile} from '../../api-calls/user/profileSlice'

const schema = z.object({
  username: z
    .string()
    .trim()
    .min(1, "Username is required")
    .min(3, "Username should be at least 3 characters long"),

  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password should be at least 8 characters long")
})

const UserLogin = () => {

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(schema)
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loginError, setLoginError] = useState("")

  const dispatcher = useDispatch()
  const navigate = useNavigate()

  const { loading, success, error } = useSelector(
    (state) => state.createSlice
  )

  useEffect(() => {

    if (errors.username) {
      setLoginError(errors.username.message)
      return
    }

    if (errors.password) {
      setLoginError(errors.password.message)
      return
    }

    setLoginError("")

  }, [errors])


  useEffect(() => {

  const handleLoginSuccess = async () => {
    try {
      toast.success(success.message, {
        style: toastStyles.success
      });

      dispatcher(loginSuccess());
      dispatcher(clearMessage());

      await dispatcher(userProfile()).unwrap();

      navigate("/root", { replace: true });

    } catch (error) {
      console.error("Profile loading failed:", error);
      setLoginError("Unable to load user profile. Please try again.");
    }
  };

  if (success) {
    handleLoginSuccess();
  }

  if (error) {
    if (error.errors) {
      const message = Object.values(error.errors)[0];
      setLoginError(message);
    } else {
      setLoginError(error.message || "Login failed");
    }

    dispatcher(clearMessage());
  }

}, [success, error, dispatcher, navigate]);

  const handleUsernameChange = () => {
    setLoginError("")
  }

  const handlePasswordChange = () => {
    setLoginError("")
  }

  const onSubmit = (data) => {

    setLoginError("")
    dispatcher(clearMessage())
    dispatcher(clearProfileMessage())

    dispatcher(loginUser(data))
  }


  return (
    <div className='main-login'>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className='sub-login'
      >

        <div className='heading-login'>

          <h1>Welcome Back</h1>

          <p>Sign in to continue chatting</p>

          <p>with your friends</p>

        </div>


        <div className='input-login'>

           {loginError && (
          <p className='login-form-error'>
            {loginError}
          </p>
        )}

          <div className="input-group">

            <label>Username</label>

            <div className="input-box">

             <span> <MdPerson2 size={24} /></span>

              <input
                className='input-1'
                type="text"
                placeholder='username'
                id='username'
                autoComplete='username'
                {...register('username', {
                  onChange: handleUsernameChange
                })}
              />

            </div>

          </div>

          <div className="input-group">

            <label>Password</label>

            <div className="input-box">

                <span>
              <MdPassword size={24} /></span>

              <input
                className='input-1'
                type={showPassword ? "text" : "password"}
                placeholder='password'
                id='password'
                autoComplete='current-password'
                {...register('password', {
                  onChange: handlePasswordChange
                })}
              />

              <span
                className='password-eye'
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <FaEye size={20}/> : <FaEyeSlash size={20}/>}
              </span>

            </div>

          </div>

        </div>

        <div className='check-box'>

          <p>
            <Link to="/forget-password">
              Forgot Password?
            </Link>
          </p>

        </div>

        <div className='submit-login'>

          <button
            type='submit'
            disabled={loading}
          >

            {loading ? (
              <span className='spinner'></span>
            ) : (
              "Login"
            )}

          </button>

          <p>
            Don't have an account?
            <span>
              <Link to='/register'>
                   Register
              </Link>
            </span>
          </p>

        </div>

      </form>

    </div>
  )
}

export default UserLogin
