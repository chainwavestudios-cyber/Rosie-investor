/**
 * The entities the internal backup gateway may export.
 *
 * Generated from base44/entities/*.jsonc. The gateway rejects anything not on
 * this list with a 400, so a caller can never point the export at an arbitrary
 * resource. Regenerate this list when an entity is added.
 */
export const BACKUP_ENTITY_ALLOWLIST: string[] = [
  'AIAgentConfig', 'AIAgentScript', 'AICostReport', 'AICreditUsage', 'AccreditationDocument',
  'AdminChat', 'AnalyticsSession', 'AppNotification', 'Appointment', 'AssistantLineStatus',
  'AssistantTask', 'AutomationConfig', 'BOBAddonKnowledge', 'BOBAdminAudit', 'BOBBillingEvent',
  'BOBInquiry', 'BOBKnowledge', 'BOBMember', 'BOBOrganization', 'BOBPresence', 'BOBRecording',
  'BOBScript', 'BOBTrainingSession', 'BOBVoiceGrant', 'BOBWorkflow', 'BobCallback', 'BobSession',
  'BobTrainingLog', 'BobTranscript', 'CallLog', 'CallStatus', 'CloserPitch', 'ClosingPhoneNumber',
  'ClosingScriptConfig', 'ComplianceIssue', 'ComplianceKnowledgeBase', 'ComplianceNote',
  'ComplianceRecord', 'ComplianceRemedy', 'ComplianceSettings', 'ContactList', 'ContactNote',
  'CreditorListEntry', 'CustomerInsight', 'DebtCalendarEventStatus', 'DebtCallTranscript',
  'DebtCoachTip', 'DebtCoachUser', 'DebtCoachUserSetting', 'DebtEmailTemplate', 'DebtIntentSnapshot',
  'DebtKBProposal', 'DebtLead', 'DebtLeadActivity', 'DebtMarketingCampaign', 'DebtMarketingReport',
  'DebtMarketingSend', 'DebtQAHistory', 'DebtScript', 'DebugLog', 'DialerSession', 'DocusignRequest',
  'EmailAudioEngagement', 'EmailCampaign', 'EmailCampaignJob', 'EmailCampaignRecipient',
  'EmailCampaignTemplate', 'EmailImageAsset', 'EmailLog', 'EmailMessage', 'EmailOptIn',
  'EmailTrackingEvent', 'EngagementHotLead', 'FronterActivityLog', 'FronterAgreement',
  'FronterCallComment', 'FronterCallReport', 'FronterCallTranscript', 'FronterChatMessage',
  'FronterDailyReport', 'FronterEmailTemplate', 'FronterHeadsUp', 'FronterHoldAudio',
  'FronterKnowledgeBase', 'FronterLead', 'FronterLineAssignment', 'FronterMeeting',
  'FronterPaymentInfo', 'FronterPerformanceReport', 'FronterPopupMessage', 'FronterQuote',
  'FronterScript', 'FronterTimeEntry', 'GlobalScript', 'HistoricalQAExample', 'HomeChatConfig',
  'HomeChatMessage', 'HomeChatSession', 'HotCallAlert', 'HotCallSettings', 'InboundAudioCache',
  'InboundCallAudio', 'Interview', 'InvestorUpdate', 'InvestorUser', 'KnowledgeBase',
  'KnowledgeBaseConfig', 'Lead', 'LeadHistory', 'LeadMemory', 'LeadVaultEntry', 'ManagerComment',
  'Objection', 'PhoneValidationUsage', 'PortalSettings', 'PressRelease', 'RateDropCampaign',
  'RateDropMailer', 'RateDropSend', 'RateDropTemplate', 'RosieChatLog', 'RosieReceptionCall',
  'RosieReceptionConfig', 'SavedLayout', 'ScorecardEntry', 'ScoringConfig', 'ScrapedLead', 'Script',
  'ScriptBackup', 'SignNowRequest', 'SiteVisit', 'SmartLeadConfig', 'SmartLeadFeedback', 'SmsMessage',
  'SmsOptIn', 'SuperAdminConfig', 'TrainingAttendee', 'User', 'VideoQualifyConfig',
  'VideoQualifySession',
];