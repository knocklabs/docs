import apiIdempotency from "./api/idempotency";
import messagesGet from "./messages/get";
import messagesGetActivities from "./messages/get-activities";
import messagesGetContent from "./messages/get-content";
import messagesGetEvents from "./messages/get-events";
import messagesList from "./messages/list";
import objectsBulkDelete from "./objects/bulk-delete";
import objectsBulkSet from "./objects/bulk-set";
import objectsDelete from "./objects/delete";
import objectsGet from "./objects/get";
import objectsGetChannelData from "./objects/get-channel-data";
import objectsGetPreferences from "./objects/get-preferences";
import objectsList from "./objects/list";
import objectsListPreferences from "./objects/list-preferences";
import objectsMessages from "./objects/messages";
import objectsSet from "./objects/set";
import objectsSetChannelDataDiscordBot from "./objects/set-channel-data-discord-bot";
import objectsSetChannelDataDiscordWebhook from "./objects/set-channel-data-discord-webhook";
import objectsSetChannelDataMsTeams from "./objects/set-channel-data-ms-teams";
import objectsSetChannelDataSlack from "./objects/set-channel-data-slack";
import objectsSetPreferences from "./objects/set-preferences";
import objectsUnsetChannelData from "./objects/unset-channel-data";
import sdksInstall from "./sdks/install";
import tenantsDelete from "./tenants/delete";
import tenantsGet from "./tenants/get";
import tenantsList from "./tenants/list";
import tenantsSet from "./tenants/set";
import usersBulkDelete from "./users/bulk-delete";
import usersBulkIdentify from "./users/bulk-identify";
import usersBulkSetPreferences from "./users/bulk-set-preferences";
import usersDelete from "./users/delete";
import usersGet from "./users/get";
import usersGetChannelData from "./users/get-channel-data";
import usersGetPreferences from "./users/get-preferences";
import usersIdentify from "./users/identify";
import usersIdentifyChannelData from "./users/identify-channel-data";
import usersListPreferences from "./users/list-preferences";
import usersMerge from "./users/merge";
import usersMessages from "./users/messages";
import usersSetChannelData from "./users/set-channel-data";
import usersSetChannelDataAwsSns from "./users/set-channel-data-aws-sns";
import usersSetChannelDataDevices from "./users/set-channel-data-devices";
import usersSetChannelDataOneSignal from "./users/set-channel-data-one-signal";
import usersSetChannelDataPush from "./users/set-channel-data-push";
import usersSetPreferences from "./users/set-preferences";
import usersSetPreferencesPerTenant from "./users/set-preferences-per-tenant";
import usersSetPreferencesWithConditions from "./users/set-preferences-with-conditions";
import usersUnsetChannelData from "./users/unset-channel-data";
import workflowsCancel from "./workflows/cancel";
import workflowsCancelWithRecipients from "./workflows/cancel-with-recipients";
import workflowsPlayground from "./workflows/playground";
import workflowsTrigger from "./workflows/trigger";
import workflowsTriggerWithActor from "./workflows/trigger-with-actor";
import workflowsTriggerWithAttachment from "./workflows/trigger-with-attachment";
import workflowsTriggerWithBrandingTenant from "./workflows/trigger-with-branding-tenant";
import workflowsTriggerWithIdentification from "./workflows/trigger-with-identification";
import workflowsTriggerWithObjectAsActor from "./workflows/trigger-with-object-as-actor";
import workflowsTriggerWithObjectAsRecipient from "./workflows/trigger-with-object-as-recipient";
import workflowsTriggerWithObjectIdentification from "./workflows/trigger-with-object-identification";
import workflowsTriggerWithTenant from "./workflows/trigger-with-tenant";
import workflowsTriggerWithUserChannelData from "./workflows/trigger-with-user-channel-data";
import workflowsTriggerWithUserIdentification from "./workflows/trigger-with-user-identification";
import workflowsTriggerWithUserPreferences from "./workflows/trigger-with-user-preferences";

/** Code samples by language, such as `{ curl: "...", node: "..." }`. */
export type CodeSnippet = Record<string, string>;

/** Every sample that `<MultiLangCodeBlock snippet="..." />` can show. */
export const snippets: Record<string, CodeSnippet> = {
  // Api
  "api.idempotency": apiIdempotency,
  // Sdks
  "sdks.install": sdksInstall,
  // Users
  "users.bulkIdentify": usersBulkIdentify,
  "users.bulkDelete": usersBulkDelete,
  "users.identify": usersIdentify,
  "users.get": usersGet,
  "users.delete": usersDelete,
  "users.merge": usersMerge,
  "users.messages": usersMessages,
  "users.setPreferences": usersSetPreferences,
  "users.setPreferences.conditions": usersSetPreferencesWithConditions,
  "users.setPreferences.perTenant": usersSetPreferencesPerTenant,
  "users.bulkSetPreferences": usersBulkSetPreferences,
  "users.listPreferences": usersListPreferences,
  "users.getPreferences": usersGetPreferences,
  "users.getChannelData": usersGetChannelData,
  "users.setChannelData": usersSetChannelData,
  "users.setChannelDataDevices": usersSetChannelDataDevices,
  "users.setChannelData-push": usersSetChannelDataPush,
  "users.setChannelData-one-signal": usersSetChannelDataOneSignal,
  "users.setChannelData-aws-sns": usersSetChannelDataAwsSns,
  "users.unsetChannelData": usersUnsetChannelData,
  "users.identifyChannelData": usersIdentifyChannelData,
  // Messages
  "messages.list": messagesList,
  "messages.get": messagesGet,
  "messages.getActivities": messagesGetActivities,
  "messages.getContent": messagesGetContent,
  "messages.getEvents": messagesGetEvents,
  // Objects
  "objects.list": objectsList,
  "objects.set": objectsSet,
  "objects.get": objectsGet,
  "objects.delete": objectsDelete,
  "objects.bulkSet": objectsBulkSet,
  "objects.bulkDelete": objectsBulkDelete,
  "objects.messages": objectsMessages,
  "objects.setChannelData.slack": objectsSetChannelDataSlack,
  "objects.setChannelData.msTeams": objectsSetChannelDataMsTeams,
  "objects.setChannelData.discord.webhook": objectsSetChannelDataDiscordWebhook,
  "objects.setChannelData.discord.bot": objectsSetChannelDataDiscordBot,
  "objects.unsetChannelData": objectsUnsetChannelData,
  "objects.getChannelData": objectsGetChannelData,
  "objects.listPreferences": objectsListPreferences,
  "objects.getPreferences": objectsGetPreferences,
  "objects.setPreferences": objectsSetPreferences,
  // Tenants
  "tenants.list": tenantsList,
  "tenants.get": tenantsGet,
  "tenants.set": tenantsSet,
  "tenants.delete": tenantsDelete,
  // Workflows
  "workflows.cancel": workflowsCancel,
  "workflows.cancel-with-recipients": workflowsCancelWithRecipients,
  "workflows.trigger": workflowsTrigger,
  "workflows.trigger-with-identification": workflowsTriggerWithIdentification,
  "workflows.trigger-with-user-identification":
    workflowsTriggerWithUserIdentification,
  "workflows.trigger-with-object-identification":
    workflowsTriggerWithObjectIdentification,
  "workflows.trigger-with-actor": workflowsTriggerWithActor,
  "workflows.trigger-with-object-as-recipient":
    workflowsTriggerWithObjectAsRecipient,
  "workflows.trigger-with-object-as-actor": workflowsTriggerWithObjectAsActor,
  "workflows.trigger-with-tenant": workflowsTriggerWithTenant,
  "workflows.trigger-with-branding-tenant": workflowsTriggerWithBrandingTenant,
  "workflows.trigger-with-attachment": workflowsTriggerWithAttachment,
  "workflows.trigger-with-user-channel-data":
    workflowsTriggerWithUserChannelData,
  "workflows.trigger-with-user-preferences":
    workflowsTriggerWithUserPreferences,
  "workflows.playground": workflowsPlayground,
};

/** The order languages appear in the switcher and in the markdown export. */
export const SNIPPET_LANGUAGE_ORDER = [
  "curl",
  "shell",
  "node",
  "javascript",
  "jsweb",
  "ruby",
  "python",
  "php",
  "go",
  "java",
  "csharp",
  "elixir",
  "swift",
  "kotlin",
  "json",
  "yaml",
] as const;
