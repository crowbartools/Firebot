"use strict";
(function() {
    angular
        .module("firebotApp")
        .controller("rolesAndRanksController", function($scope, utilityService, viewerRolesService, viewerRanksService) {

            $scope.activeTab = 0;

            /**
             * Roles
             */
            $scope.viewerRolesService = viewerRolesService;

            $scope.customRoleHeaders = [
                {
                    name: "NAME",
                    icon: "fa-tag",
                    dataField: "name",
                    cellTemplate: `{{data.name}}`
                },
                {
                    name: "MEMBERS",
                    icon: "fa-user",
                    cellTemplate: `{{data.viewers.length}}`
                }
            ];

            $scope.customRoleMenuOptions = (item) => {
                const options = [
                    {
                        html: `<a href ><i class="far fa-pen" style="margin-right: 10px;"></i> Edit</a>`,
                        click: function () {
                            viewerRolesService.showAddOrEditCustomRoleModal(item);
                        }
                    },
                    {
                        html: `<a href style="color: #fb7373;"><i class="far fa-trash-alt" style="margin-right: 10px;"></i> Delete</a>`,
                        click: function () {
                            viewerRolesService.showRoleDeleteModal(item);
                        }
                    }
                ];

                return options;
            };

            $scope.automaticRoleHeaders = [
                {
                    name: "NAME",
                    icon: "fa-tag",
                    dataField: "name",
                    cellTemplate: `{{data.name}}`
                },
                {
                    name: "TYPE",
                    dataField: "type",
                    cellTemplate: `{{data.type | capitalize}}`
                },
                {
                    name: "MEMBERS",
                    icon: "fa-user",
                    cellTemplate: `{{memberCount}}`,
                    cellController: ($scope) => {
                        switch ($scope.data?.type) {
                            case "twitch":
                                $scope.memberCount = viewerRolesService.getViewersForTwitchRole($scope.data.id).length;
                                break;

                            case "firebot":
                                $scope.memberCount = viewerRolesService.getViewersForFirebotRole($scope.data.id).length;
                                break;

                            case "team":
                                $scope.memberCount = viewerRolesService.getTwitchTeamMembers($scope.data.id).length;
                                break;

                            default:
                                $scope.memberCount = "";
                                break;
                        }
                    }
                }
            ];

            $scope.automaticRoleMenuOptions = (item) => {
                const options = [
                    ...(item.type === "twitch" ?
                        [
                            {
                                html: `<a href ><i class="far fa-eye" style="margin-right: 10px;"></i> View</a>`,
                                click: function () {
                                    viewerRolesService.showViewTwitchRoleModal(item);
                                }
                            }
                        ] : [
                            {
                                html: `<a href class="muted">No actions available</a>`
                            }
                        ]
                    )
                ];

                return options;
            };

            /**
             * Ranks
             */
            $scope.viewerRanksService = viewerRanksService;

            $scope.rankLadderHeaders = [
                {
                    name: "NAME",
                    icon: "fa-tag",
                    dataField: "name",
                    sortable: true,
                    cellTemplate: `{{data.name}}`
                },
                {
                    name: "MODE",
                    icon: "fa-bring-forward",
                    cellTemplate: `{{data.mode | capitalize}}`
                },
                {
                    name: "RANKS",
                    icon: "fa-medal",
                    cellTemplate: `{{data.ranks.length}}`
                }
            ];

            $scope.rankLadderMenuOptions = (item) => {
                const options = [
                    {
                        html: `<a href ><i class="far fa-pen" style="margin-right: 10px;"></i> Edit</a>`,
                        click: function () {
                            viewerRanksService.showAddOrEditRankLadderModal(item);
                        }
                    },
                    {
                        html: `<a href ><i class="far fa-clone" style="margin-right: 10px;"></i> Duplicate</a>`,
                        click: function () {
                            viewerRanksService.duplicateRankLadder(item.id);
                        }
                    },
                    ...(item.mode === "auto" ?
                        [
                            {
                                html: `<a href ><i class="far fa-calculator" style="margin-right: 10px;"></i> Recalculate Ranks</a>`,
                                click: function () {
                                    viewerRanksService.showRecalculateRanksModal(item);
                                }
                            }
                        ] : []
                    ),
                    {
                        html: `<a href style="color: #fb7373;"><i class="far fa-trash-alt" style="margin-right: 10px;"></i> Delete</a>`,
                        click: function () {
                            utilityService
                                .showConfirmationModal({
                                    title: "Delete Rank Ladder",
                                    question: `Are you sure you want to delete the Rank Ladder "${item.name}"?`,
                                    confirmLabel: "Delete",
                                    confirmBtnType: "btn-danger"
                                })
                                .then((confirmed) => {
                                    if (confirmed) {
                                        viewerRanksService.deleteRankLadder(item.id);
                                    }
                                });

                        },
                        compile: true
                    }
                ];

                return options;
            };
        });
})();
