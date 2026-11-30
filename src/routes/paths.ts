export const paths = {
  login: '/login',
  signup: '/signup',
  signupVerify: '/signup/verify',
  signupBusiness: '/signup/business',
  signupKyc: '/signup/kyc',
  selectBusiness: '/select-business',
  dashboard: '/',
  overview: '/',
  calendar: '/calendar',
  bookings: '/bookings',
  wallet: '/wallet',
  clients: '/clients',
  clientDetail: '/clients/:clientId',
  referrals: '/referrals',
  referralProgramme: '/referrals/:programmeId',
  services: '/services',
  serviceCategories: '/services/categories',
  availability: '/availability',
  storefront: '/storefront',
  customDomain: '/custom-domain',
  settings: '/settings',
  kyc: '/kyc',
  team: '/team',
  branches: '/branches',
  branchDetail: '/branches/:branchId',
} as const

/** Tabs of the Setup page (/settings?tab=…). Team, Branches and Storefront live here, not in the sidebar. */
export const SETUP_TABS = ['kyc', 'payments', 'plan', 'domain', 'storefront', 'team', 'branches'] as const
export type SetupTab = typeof SETUP_TABS[number]
export const setupPath = (tab: SetupTab) => `${paths.settings}?tab=${tab}`

/** Custom-domain upgrade plans, with lower tiers filtered out. */
export const customDomainUpgradePath = () => `${setupPath('plan')}&upgrade=custom-domain`

/** One branch's staff: a sub-view of Setup → Branches. */
export const branchPath = (id: string) => `${paths.settings}?tab=branches&branch=${encodeURIComponent(id)}`

/** Tabs of the Services page (/services?tab=…). Availability lives here, not in the sidebar. */
export const SERVICES_TABS = ['services', 'availability', 'history'] as const
export type ServicesTab = typeof SERVICES_TABS[number]
export const servicesPath = (tab: ServicesTab) => (tab === 'services' ? paths.services : `${paths.services}?tab=${tab}`)

/** One client's page. */
export const clientPath = (id: string) => `/clients/${encodeURIComponent(id)}`
export const referralProgrammePath = (id: string) => `${paths.referrals}/${encodeURIComponent(id)}`
