import { useEffect, useRef } from 'react'

import {
  Form,
  Label,
  TextField,
  PasswordField,
  Submit,
  FieldError,
} from '@redwoodjs/forms'
import { Link, navigate, routes } from '@redwoodjs/router'
import { Metadata } from '@redwoodjs/web'
import { toast, Toaster } from '@redwoodjs/web/toast'

import { useAuth } from 'src/auth'
import { getPostAuthRoute } from 'src/postAuthRoute'

const LoginPage = () => {
  const { isAuthenticated, currentUser, logIn } = useAuth()

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      navigate(getPostAuthRoute(currentUser))
    }
  }, [isAuthenticated, currentUser])

  const usernameRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    usernameRef.current?.focus()
  }, [])

  const onSubmit = async (data: Record<string, string>) => {
    const response = await logIn({
      username: data.username,
      password: data.password,
    })

    if (response.message) {
      toast(response.message)
    } else if (response.error) {
      toast.error(response.error)
    } else {
      toast.success('Welcome back!')
    }
  }

  return (
    <>
      <Metadata title="Login" />

      <main className="flex min-h-screen items-center justify-center px-4 py-10">
        <Toaster toastOptions={{ className: 'rw-toast', duration: 6000 }} />
        <div className="w-full max-w-md">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <header className="border-b border-slate-200 bg-slate-50 px-5 py-4">
              <h2 className="text-lg font-semibold text-slate-900">Login</h2>
            </header>

            <div className="px-5 py-5">
              <div className="mt-0">
                <Form onSubmit={onSubmit} className="mt-0">
                  <Label
                    name="username"
                    className="mb-1 mt-0 block text-sm font-medium text-slate-700"
                    errorClassName="rw-label rw-label-error"
                  >
                    Username
                  </Label>
                  <TextField
                    name="username"
                    className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                    errorClassName="rw-input rw-input-error"
                    ref={usernameRef}
                    validation={{
                      required: {
                        value: true,
                        message: 'Username is required',
                      },
                    }}
                  />

                  <FieldError name="username" className="rw-field-error" />

                  <Label
                    name="password"
                    className="rw-label"
                    errorClassName="rw-label rw-label-error"
                  >
                    Password
                  </Label>
                  <PasswordField
                    name="password"
                    className="rw-input"
                    errorClassName="rw-input rw-input-error"
                    autoComplete="current-password"
                    validation={{
                      required: {
                        value: true,
                        message: 'Password is required',
                      },
                    }}
                  />

                  <div className="rw-forgot-link">
                    <Link
                      to={routes.forgotPassword()}
                      className="text-xs text-blue-600 hover:text-blue-700"
                    >
                      Forgot Password?
                    </Link>
                  </div>

                  <FieldError name="password" className="rw-field-error" />

                  <div className="mt-6">
                    <Submit className="inline-flex w-full justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
                      Login
                    </Submit>
                  </div>
                </Form>
              </div>
            </div>
          </div>
          <div className="mt-4 text-center text-sm text-slate-600">
            <span>Don&apos;t have an account?</span>{' '}
            <Link
              to={routes.signup()}
              className="font-medium text-blue-600 hover:text-blue-700"
            >
              Sign up!
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}

export default LoginPage
