export const MEETING_TOOLS = [
  {
    key: 'google_meet',
    label: 'Google Meet',
    connector: 'googlemeet',
    blurb: 'Review calls and join links straight from the prospect record.',
  },
  {
    key: 'zoom',
    label: 'Zoom',
    connector: null,
    blurb: 'Your own Zoom account keys switch this on — no connector needed.',
  },
  {
    key: 'microsoft_teams',
    label: 'Microsoft Teams',
    connector: 'microsoft_teams',
    blurb: 'For an agency already living inside Microsoft 365.',
  },
];

export const INTEGRATION_GROUPS = [
  {
    key: 'calendar',
    label: 'Calendar and scheduling',
    note: 'Book the review, keep the follow-up on the calendar.',
    tools: [
      { key: 'googlecalendar', label: 'Google Calendar', connector: 'googlecalendar', blurb: 'Reviews and follow-ups land on the right calendar.' },
      { key: 'calendly', label: 'Calendly', connector: 'calendly', blurb: 'Let prospects pick their own review slot.' },
      { key: 'outlook', label: 'Outlook calendar', connector: 'outlook', blurb: 'Mail and calendar in one connected account.' },
      { key: 'outlook_email', label: 'Outlook Mail', connector: 'outlook', blurb: 'Read-only Microsoft 365 inbox connection.' },
    ],
  },
  {
    key: 'email',
    label: 'Email, documents, e-signature',
    note: 'Client correspondence, sheets and signed applications.',
    tools: [
      { key: 'zohomail', label: 'Zoho Mail', connector: 'zohomail', blurb: 'Business mailboxes on a domain you own.' },
      { key: 'gmail', label: 'Gmail', connector: 'gmail', blurb: 'Send and read from a Google mailbox.' },
      { key: 'docusign', label: 'DocuSign', connector: 'docusign', blurb: 'Send applications out for signature.' },
      { key: 'microsoft_word', label: 'Word', connector: 'microsoft_word', blurb: 'Templates and client letters.' },
      { key: 'microsoft_powerpoint', label: 'PowerPoint', connector: 'microsoft_powerpoint', blurb: 'Seminar and review decks.' },
      { key: 'excel', label: 'Excel', connector: 'excel', blurb: 'Carrier and book-of-business workbooks.' },
      { key: 'dropbox', label: 'Dropbox', connector: 'dropbox', blurb: 'Files and a nightly copy of the book.' },
    ],
  },
  {
    key: 'web',
    label: 'Website and hosting',
    note: 'Where the branded agency site and client-facing pages live.',
    tools: [
      { key: 'wix', label: 'Wix', connector: 'wix', blurb: 'Host the agency site and pull its form submissions in as leads.' },
      { key: 'wordpress_com', label: 'WordPress.com', connector: 'wordpress_com', blurb: 'Content-managed agency site.' },
      { key: 'instagram', label: 'Instagram', connector: 'instagram', blurb: 'Social proof and branded posts.' },
    ],
  },
  {
    key: 'crm',
    label: 'CRM, records and backups',
    note: 'Two-way sync for the book of business, and where a nightly copy goes.',
    tools: [
      { key: 'zohocrm', label: 'Zoho CRM', connector: 'zohocrm', blurb: 'Push prospects and clients into an existing CRM.' },
      { key: 'salesforce', label: 'Salesforce', connector: 'salesforce', blurb: 'For an agency already on Salesforce.' },
      { key: 'hubspot', label: 'HubSpot', connector: 'hubspot', blurb: 'Marketing and contact sync.' },
      { key: 'quickbooks', label: 'QuickBooks', connector: 'quickbooks', blurb: 'Commissions and premium alongside the book.' },
      { key: 'supabase', label: 'Supabase', connector: 'supabase', blurb: 'Nightly backup destination for records.' },
    ],
  },
  {
    key: 'growth',
    label: 'Marketing, ads and social',
    note: 'Where new leads come from, and where your content goes.',
    tools: [
      { key: 'facebook_pages', label: 'Facebook Pages', connector: 'facebook_pages', blurb: 'Page posts, messages and insights.' },
      { key: 'meta_ads', label: 'Meta Ads', connector: 'meta_ads', blurb: 'Campaigns and lead forms.' },
      { key: 'linkedin', label: 'LinkedIn', connector: 'linkedin', blurb: 'Recruiting and professional reach.' },
      { key: 'x', label: 'X', connector: 'x', blurb: 'Announcements and thought leadership.' },
      { key: 'tiktok', label: 'TikTok', connector: 'tiktok', blurb: 'Short-form reach for younger buyers.' },
      { key: 'youtube', label: 'YouTube', connector: 'youtube', blurb: 'Seminar replays and explainers.' },
      { key: 'mailchimp', label: 'Mailchimp', connector: 'mailchimp', blurb: 'Newsletter and nurture sequences.' },
    ],
  },
  {
    key: 'telephony',
    label: 'Telephony and messaging',
    note: 'The numbers your calls and texts actually run through.',
    tools: [
      { key: 'twilio', label: 'Twilio', connector: null, blurb: 'Programmable voice and SMS for outreach and reminders.' },
      { key: 'ringcentral', label: 'RingCentral', connector: null, blurb: 'Agency phone system with recording and voicemail.' },
      { key: 'droid_sms', label: 'Droid SMS', connector: null, blurb: 'Individual agent texting from your own number.' },
    ],
  },
  {
    key: 'productivity',
    label: 'Teamwork and projects',
    note: 'Where the non-selling work gets tracked.',
    tools: [
      { key: 'slack', label: 'Slack', connector: 'slack', blurb: 'Alerts and handoffs into a team channel.' },
      { key: 'notion', label: 'Notion', connector: 'notion', blurb: 'Team wiki and process documentation.' },
      { key: 'asana', label: 'Asana', connector: 'asana', blurb: 'Onboarding and renewal task lists.' },
      { key: 'clickup', label: 'ClickUp', connector: 'clickup', blurb: 'Campaigns and back-office projects.' },
      { key: 'linear', label: 'Linear', connector: 'linear', blurb: 'Issue tracking for the ops team.' },
      { key: 'jira', label: 'Jira', connector: 'jira', blurb: 'Escalations and carrier follow-ups.' },
      { key: 'confluence', label: 'Confluence', connector: 'confluence', blurb: 'Compliance documentation and procedures.' },
      { key: 'airtable', label: 'Airtable', connector: 'airtable', blurb: 'Flexible carrier and product tables.' },
      { key: 'todoist', label: 'Todoist', connector: 'todoist', blurb: 'Personal follow-up lists per agent.' },
      { key: 'miro', label: 'Miro', connector: 'miro', blurb: 'Workshops and book reviews on a board.' },
    ],
  },
  {
    key: 'files',
    label: 'Documents and storage',
    note: 'Where applications, policy copies and carrier files live.',
    tools: [
      { key: 'googledrive', label: 'Google Drive', connector: 'googledrive', blurb: 'Attach carrier documents from Drive.' },
      { key: 'googlesheets', label: 'Google Sheets', connector: 'googlesheets', blurb: 'Book-of-business sheets and imports.' },
      { key: 'googledocs', label: 'Google Docs', connector: 'googledocs', blurb: 'Letters and summaries from a template.' },
      { key: 'box', label: 'Box', connector: 'box', blurb: 'Compliance-grade document retention.' },
      { key: 'one_drive', label: 'OneDrive', connector: 'one_drive', blurb: 'Files for a Microsoft 365 agency.' },
      { key: 'share_point', label: 'SharePoint', connector: 'share_point', blurb: 'Shared library with permissions.' },
    ],
  },
  {
    key: 'analytics',
    label: 'Data and reporting',
    note: 'Where the warehouse copy and the analytics live.',
    tools: [
      { key: 'googlebigquery', label: 'BigQuery', connector: 'googlebigquery', blurb: 'Query production and loss ratios at scale.' },
      { key: 'snowflake', label: 'Snowflake', connector: 'snowflake', blurb: 'Warehouse copy of the book.' },
      { key: 'databricks', label: 'Databricks', connector: 'databricks', blurb: 'Modelling on top of the warehouse.' },
      { key: 'posthog', label: 'PostHog', connector: 'posthog', blurb: 'Product and funnel analytics.' },
    ],
  },
  {
    key: 'forms',
    label: 'Forms and events',
    note: 'Where quote requests and seminar sign-ups arrive from.',
    tools: [
      { key: 'googleforms', label: 'Google Forms', connector: 'googleforms', blurb: 'Quote requests straight into the lead vault.' },
      { key: 'typeform', label: 'Typeform', connector: 'typeform', blurb: 'Conversion-friendly intake forms.' },
      { key: 'eventbrite', label: 'Eventbrite', connector: 'eventbrite', blurb: 'Seminar registrations as prospects.' },
      { key: 'google_contacts', label: 'Google Contacts', connector: 'google_contacts', blurb: 'Keep both address books in step.' },
    ],
  },
  {
    key: 'support',
    label: 'Client support and engineering',
    note: 'Service desk and the team that keeps the stack upright.',
    tools: [
      { key: 'intercom', label: 'Intercom', connector: 'intercom', blurb: 'Client questions from the portal.' },
      { key: 'gorgias', label: 'Gorgias', connector: 'gorgias', blurb: 'Shared inbox for client service.' },
      { key: 'zendesk_alt', label: 'Zoho Desk', connector: null, blurb: 'Ticket queue on your own Zoho keys.' },
      { key: 'github', label: 'GitHub', connector: 'github', blurb: 'Custom automations and templates.' },
      { key: 'gitlab', label: 'GitLab', connector: 'gitlab', blurb: 'Private repository sync.' },
      { key: 'sentry', label: 'Sentry', connector: 'sentry', blurb: 'Error tracking for your integrations.' },
    ],
  },
];

export const ALL_TOOLS = [...MEETING_TOOLS, ...INTEGRATION_GROUPS.flatMap((group) => group.tools)];

export const TOOL_BY_KEY = Object.fromEntries(ALL_TOOLS.map((tool) => [tool.key, tool]));

export function toolStatus(tool) {
  return tool.connector ? 'connector' : 'keys';
}