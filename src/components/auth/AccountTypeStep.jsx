import { useState } from 'react'
import { Link } from 'react-router'
import AccountTypeCard from '../ui/AccountTypeCard.jsx'
import Button from '../ui/Button.jsx'
import { Building, Stethoscope, User } from '../ui/icons.js'
import { ACCOUNT_TYPES } from '../../config/accountTypes.js'
import { AuthHeader } from './AuthLayout.jsx'

const ICONS = { individual: User, business: Building, medical_professional: Stethoscope }

// Step 1 of registration. Continue stays disabled until a type is chosen, as in the Figma frame.
export default function AccountTypeStep({ onContinue }) {
  const [selected, setSelected] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (selected) onContinue(selected)
  }

  return (
    <>
      <AuthHeader
        eyebrow="Create an account · Step 1 of 2"
        title="Let's get you started"
        description="Choose the account type that best describes how you intend to use IBTask."
      />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div role="radiogroup" aria-labelledby="account-type-label" className="flex flex-col gap-3">
          <span id="account-type-label" className="sr-only">
            Account type
          </span>
          {Object.values(ACCOUNT_TYPES).map((type) => (
            <AccountTypeCard
              key={type.value}
              name="accountType"
              value={type.value}
              checked={selected === type.value}
              onChange={() => setSelected(type.value)}
              title={type.label}
              description={type.description}
              Icon={ICONS[type.value]}
            />
          ))}
        </div>

        <Button type="submit" disabled={!selected} className="w-full">
          Continue
        </Button>

        <p className="text-center text-body-sm text-ink-secondary">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-link underline-offset-4 hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </>
  )
}
