import { DisabledUsersPanel } from "../components/DisabledUsersPanel";
import { EloConfigPanel } from "../components/EloConfigPanel";
import { ResetUserPasswordPanel } from "../components/ResetUserPasswordPanel";

export function ManagePage() {
  return (
    <>
      <EloConfigPanel />

      <DisabledUsersPanel />

      <ResetUserPasswordPanel />
    </>
  );
}
