import { UniUser } from '@delta-comic/client'
import type { User } from '@delta-comic/client'
import { type LoginUser } from '@delta-comic/jmcomic-sdk'

import { pluginName } from '@/constants'
import { JmUser } from '@/models/items'
import { runtime } from '@/runtime/session'

const setCurrentUser = (login: LoginUser) => {
  const user = JmUser.fromLogin(login)
  UniUser.userBase.set(pluginName, user)
  return user
}

export const restoreUser = async () => {
  const valid = await runtime.validateSession()
  if (!valid) return false
  runtime.signal.throwIfAborted()
  setCurrentUser(valid)
  return true
}

export const login = async (by: User.Method) => {
  const form = await by.form({
    username: { type: 'string', info: 'jmcomic.auth.username' },
    password: { type: 'string', info: 'jmcomic.auth.password' },
  })
  setCurrentUser(await runtime.login(form))
}

export const signUp = async (by: User.Method) => {
  const form = await by.form({
    username: { type: 'string', info: 'jmcomic.auth.username' },
    email: { type: 'string', info: 'jmcomic.auth.email' },
    password: { type: 'string', info: 'jmcomic.auth.password' },
    password_confirm: { type: 'string', info: 'jmcomic.auth.passwordConfirm' },
    gender: {
      type: 'radio',
      comp: 'radio',
      info: 'jmcomic.auth.gender',
      selects: [
        { label: 'jmcomic.gender.male', value: 'Male' },
        { label: 'jmcomic.gender.female', value: 'Female' },
      ],
    },
  })
  if (form.gender !== 'Male' && form.gender !== 'Female')
    throw new Error(runtime.translate('jmcomic.auth.invalidGender'))
  await runtime.jm.auth.signUp({ ...form, gender: form.gender }, runtime.signal)
  setCurrentUser(
    await runtime.login({ username: form.username, password: form.password }, runtime.signal),
  )
}