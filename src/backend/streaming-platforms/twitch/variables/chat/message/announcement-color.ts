import type { ReplaceVariable, TriggersObject } from "../../../../../../types/variables";

const triggers: TriggersObject = {};
triggers["manual"] = true;
triggers["command"] = true;
triggers["event"] = [
    "twitch:announcement"
];

const model : ReplaceVariable = {
    definition: {
        handle: "announcementColor",
        description: "Outputs the highlight color of the announcement (`PRIMARY`, `BLUE`, `GREEN`, `ORANGE`, or `PURPLE`).",
        triggers: triggers,
        categories: ["common", "trigger based"],
        possibleDataOutput: ["text"]
    },
    evaluator: (trigger) => {
        return trigger.metadata?.eventData?.announcementColor as string
            ?? trigger.metadata?.announcementColor;
    }
};

export default model;