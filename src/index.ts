import { scanContentAction } from "./rovo/actions.ts";
export const scanContent = scanContentAction;
export const panelResolver = (req: { payload?: { text?: string } }) => scanContentAction({ text: req?.payload?.text, source: "jira:panel" });

