// Account types. Team decision: Individual, Business and Medical Professional.
// Medical Professional replaces the earlier Legal Professional type.
// The Medical Professional description, headings and the internal value 'medical_professional' are
// PROPOSED and must be confirmed by the team. The value is sent to the backend with the registration request.
// No medical verification or document upload is included, because the team has not required one.
export const ACCOUNT_TYPES = {
  individual: {
    value: 'individual',
    label: 'Individual',
    description: 'Organise personal tasks, manage daily activities and stay on top of your priorities.',
    stepEyebrow: 'Individual · Step 2 of 2',
    heading: 'Create your individual account',
    subheading: 'Set up IBTask for your personal tasks and priorities.',
  },
  business: {
    value: 'business',
    label: 'Business',
    description: 'Manage work-related tasks and organise business activities.',
    stepEyebrow: 'Business · Step 2 of 2',
    heading: 'Create your business account',
    subheading: 'Set up IBTask for your work-related tasks.',
  },
  medical_professional: {
    value: 'medical_professional',
    label: 'Medical Professional',
    description: 'Organise clinical and professional tasks, deadlines and daily priorities.',
    stepEyebrow: 'Medical Professional · Step 2 of 2',
    heading: 'Create your medical professional account',
    subheading: 'Set up IBTask for clinical and professional tasks.',
  },
}

export function isAccountType(value) {
  return Object.prototype.hasOwnProperty.call(ACCOUNT_TYPES, value)
}
