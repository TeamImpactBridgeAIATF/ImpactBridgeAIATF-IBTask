import Checkbox from '../ui/Checkbox.jsx'
import { POLICY_LINKS, policyLinksConfigured } from '../../config/authConfig.js'

// Terms and Privacy acceptance. Links come from configuration, never hard-coded.
// Until the team supplies the official URLs, the text is shown without links and a notice explains why.
export default function TermsCheckbox({ checked, onChange, error, ...props }) {
  const label = policyLinksConfigured ? (
    <>
      I accept the{' '}
      <a
        href={POLICY_LINKS.termsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-link underline underline-offset-4"
      >
        Terms
      </a>{' '}
      &amp;{' '}
      <a
        href={POLICY_LINKS.privacyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-link underline underline-offset-4"
      >
        Privacy Policy
      </a>
    </>
  ) : (
    'I accept the Terms & Privacy Policy'
  )

  return (
    <div className="flex flex-col gap-1">
      <Checkbox checked={checked} onChange={onChange} label={label} error={error} {...props} />
      {!policyLinksConfigured && (
        <p className="pl-8 text-caption text-warning-text">
          Terms and Privacy links are awaiting the official URLs from the team. Set VITE_TERMS_URL and
          VITE_PRIVACY_URL to show them.
        </p>
      )}
    </div>
  )
}
