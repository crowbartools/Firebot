"use strict";

const twitchRoleConstants = require("../../shared/twitch-roles");
const firebotRoleConstants = require("../../shared/firebot-roles");

(function() {

    angular
        .module("firebotApp")
        .factory("viewerRolesService", function(backendCommunicator, utilityService, accountAccess) {
            const service = {};

            let cachedCustomRoles = {};
            let teamRoles = [];
            const firebotRoles = firebotRoleConstants.getFirebotRoles();
            const twitchRoles = twitchRoleConstants.getTwitchRoles();

            service.customRoles = [];

            service.getCustomRoles = function() {
                return Object.values(cachedCustomRoles);
            };

            service.refreshCustomRoles = function() {
                service.customRoles = service.getCustomRoles();
            };

            service.getCustomRole = function(id) {
                return cachedCustomRoles[id];
            };

            service.showAddOrEditCustomRoleModal = (role) => {
                utilityService.showModal({
                    component: "addOrEditCustomRoleModal",
                    breadcrumbName: "Add/Edit Custom Role",
                    size: "sm",
                    resolveObj: {
                        role: () => role
                    },
                    closeCallback: (resp) => {
                        const { action, role } = resp;

                        switch (action) {
                            case "save":
                                service.saveCustomRole(role);
                                break;
                        }
                    }
                });
            };

            service.showRoleDeleteModal = (role) => {
                utilityService.showConfirmationModal({
                    title: "Delete Role",
                    question: `Are you sure you want to delete the "${role.name}" role?`,
                    confirmLabel: "Delete"
                })
                    .then((confirmed) => {
                        if (confirmed) {
                            backendCommunicator.send("custom-roles:delete-custom-role", role.id);
                        }
                    });
            };

            service.addViewerToRole = function(roleId, viewer) {
                if (!roleId || !viewer) {
                    return;
                }

                backendCommunicator.send("custom-roles:add-viewer-to-role", { roleId, viewer });
            };

            service.removeViewerFromRole = function(roleId, userId) {
                if (!roleId || !userId) {
                    return;
                }

                backendCommunicator.send("custom-roles:remove-viewer-from-role", { roleId, userId });
            };

            service.saveCustomRole = (role) => {
                if (!role) {
                    return;
                }

                backendCommunicator.send("custom-roles:save-custom-role", role);
            };

            service.deleteCustomRole = (roleId) => {
                if (!roleId) {
                    return;
                }

                backendCommunicator.send("custom-roles:delete-custom-role", roleId);
            };

            service.saveAllCustomRoles = (roles) => {
                backendCommunicator.send("custom-roles:save-all", roles);
            };

            service.getTeamRoles = function() {
                return teamRoles;
            };

            service.getFirebotRoles = function() {
                return firebotRoles;
            };

            service.getViewersForTwitchRole = (id) => {
                switch (id) {
                    case "broadcaster":
                        return [accountAccess.accounts.streamer];
                    case "mod":
                        return backendCommunicator.fireEventSync("twitch-roles:get-moderators");
                    case "editor":
                        return backendCommunicator.fireEventSync("twitch-roles:get-editors");
                    case "vip":
                        return backendCommunicator.fireEventSync("twitch-roles:get-vips");
                    case "sub":
                        return backendCommunicator.fireEventSync("twitch-roles:get-subscribers");
                    case "tier1":
                        return backendCommunicator.fireEventSync("twitch-roles:get-subscribers").filter(s => s.subTier === "tier1");
                    case "tier2":
                        return backendCommunicator.fireEventSync("twitch-roles:get-subscribers").filter(s => s.subTier === "tier2");
                    case "tier3":
                        return backendCommunicator.fireEventSync("twitch-roles:get-subscribers").filter(s => s.subTier === "tier3");
                    case "viewerlistbot":
                        return backendCommunicator.fireEventSync("chat-roles:get-known-bots");
                    default:
                        return [];
                }
            };

            service.getViewersForFirebotRole = (id) => {
                switch (id) {
                    case "ActiveChatters":
                        return backendCommunicator.fireEventSync("firebot-roles:get-active-chatters");
                    default:
                        return [];
                }
            };

            service.getTwitchTeamMembers = (id) => {
                return backendCommunicator.fireEventSync("team-roles:get-team-members", id) ?? [];
            };

            service.showViewTwitchRoleModal = (role) => {
                utilityService.showModal({
                    component: "viewTwitchRoleModal",
                    breadcrumbName: "View Twitch Role",
                    size: "sm",
                    resolveObj: {
                        role: () => role
                    }
                });
            };

            service.updateModRoleForUser = (username, shouldBeMod) => {
                backendCommunicator.send("update-user-mod-status", { username, shouldBeMod });
            };

            service.updateVipRoleForUser = (username, shouldBeVip) => {
                backendCommunicator.send("update-user-vip-status", { username, shouldBeVip });
            };

            service.getTwitchRoles = function() {
                return twitchRoles;
            };

            service.automaticRoles = [
                ...service.getTwitchRoles(),
                ...service.getFirebotRoles(),
                ...service.getTeamRoles()
            ];

            service.getAllRoles = () => [
                ...service.getTwitchRoles(),
                ...service.getTeamRoles(),
                ...service.getFirebotRoles(),
                ...service.getCustomRoles()
            ];

            service.getRoleById = (id) => {
                const customRole = cachedCustomRoles[id];
                if (customRole != null) {
                    return customRole;
                }

                const teamRole = teamRoles.find(tr => tr.id === id);
                if (teamRole != null) {
                    return teamRole;
                }

                return twitchRoles.find(r => r.id === id);
            };

            service.doesRoleExist = function(id) {
                const role = service.getRoleById(id);
                return role != null;
            };

            backendCommunicator.onAsync("custom-roles:custom-roles-updated", async (customRoleData) => {
                if (customRoleData?.hasLegacyCustomRoles === true) {
                    utilityService.showErrorModal("Firebot ran into an issue while migrating your custom roles to the new format. Please make sure your streamer account is logged in, then restart Firebot to try again. If you continue to receive this message, please reach out for support in our Discord.");
                    return;
                }

                cachedCustomRoles = customRoleData?.roles ?? {};
                service.refreshCustomRoles();
            });

            backendCommunicator.onAsync("team-roles:team-roles-updated", async (roles) => {
                teamRoles = roles ?? [];

                service.automaticRoles = [
                    ...service.getTwitchRoles(),
                    ...service.getFirebotRoles(),
                    ...service.getTeamRoles()
                ];
            });

            backendCommunicator.send("custom-roles:ui-service-ready");
            backendCommunicator.send("team-roles:ui-service-ready");

            return service;
        });
}());