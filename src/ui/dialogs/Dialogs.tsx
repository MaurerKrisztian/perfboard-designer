import {OriginalBuildDialog} from "../posts/OriginalBuildDialog";
import {CompareBuildDialog} from "../posts/CompareBuildDialog";
import {MountingDialog} from "./MountingDialog";
import {useStore} from "../lib/store";
import {closeDialog, dialogStore, openDialog} from "./dialog-store";
import {AskDialog} from "./AskDialog";
import {ProjectsDialog} from "./ProjectsDialog";
import {ShareDialog} from "./ShareDialog";
import {ExampleProjectsDialog} from "./ExampleProjectsDialog";
import {DescriptionDialog} from "./DescriptionDialog";
import {PartListDialog} from "./PartListDialog";
import {ExportPdfDialog} from "./ExportPdfDialog";
import {VideoDialog} from "./VideoDialog";
import {AutorouteDialog} from "./AutorouteDialog";
import {AutoplaceDialog} from "./AutoplaceDialog";
import {IcEditorDialog} from "./IcEditorDialog";
import {CustomModuleDialog} from "./CustomModuleDialog";
import {CustomShapeDialog} from "./CustomShapeDialog";
import {CustomPartDialog} from "./CustomPartDialog";
import {PinNamesDialog} from "./PinNamesDialog";
import {HoleNamesDialog} from "./HoleNamesDialog";
import {DemoVideoDialog} from "./DemoVideoDialog";
import {DiscordInviteDialog} from "./DiscordInviteDialog";
import {AccountDialog} from "./AccountDialog";
import {UsersDialog} from "./UsersDialog";
import {PublishDialog} from "../posts/PublishDialog";
import {MyBuildsDialog} from "../posts/MyBuildsDialog";
import {NetlistImportDialog} from "../integrations/NetlistImportDialog";

// The open dialog (dialog-store.ts), and over it any question the editor asks.
export function Dialogs() {
  const open = useStore(dialogStore, state => state.open);
  // An editor picked in the custom part chooser goes back to it.
  const chooser = open && "fromChooser" in open ? open.fromChooser : undefined;
  const editorProps = {initialName: chooser?.initialName, onBack: chooser && (() => openDialog(chooser)), onClose: closeDialog};
  return (
    <>
      {open?.kind === "projects" && <ProjectsDialog startNew={open.startNew} onClose={closeDialog}/>}
      {open?.kind === "share" && <ShareDialog selection={open.selection} onClose={closeDialog}/>}
      {open?.kind === "examples" && <ExampleProjectsDialog onClose={closeDialog}/>}
      {open?.kind === "publish" && <PublishDialog key={open.postId} postId={open.postId} built={open.built} onClose={closeDialog}/>}
      {open?.kind === "original-build" && <OriginalBuildDialog key={open.postId} postId={open.postId} onClose={closeDialog}/>}
      {open?.kind === "compare-build" && <CompareBuildDialog postId={open.postId} onClose={closeDialog}/>}
      {open?.kind === "my-builds" && <MyBuildsDialog onClose={closeDialog}/>}
      {open?.kind === "description" && <DescriptionDialog onClose={open.fromShare ? () => openDialog({kind: "share", selection: open.fromShare}) : closeDialog}/>}
      {open?.kind === "part-list" && <PartListDialog onClose={closeDialog}/>}
      {open?.kind === "export-pdf" && <ExportPdfDialog onClose={closeDialog}/>}
      {open?.kind === "video" && <VideoDialog onClose={closeDialog}/>}
      {open?.kind === "autoroute" && <AutorouteDialog onClose={closeDialog}/>}
      {open?.kind === "autoplace" && <AutoplaceDialog onClose={closeDialog}/>}
      {open?.kind === "account" && <AccountDialog source={open.source} onClose={closeDialog}/>}
      {open?.kind === "users" && <UsersDialog onClose={() => openDialog({kind: "account"})}/>}
      {open?.kind === "demo-video" && <DemoVideoDialog firstVisit={open.firstVisit} onClose={closeDialog}/>}
      {open?.kind === "discord" && <DiscordInviteDialog onClose={closeDialog}/>}
      {open?.kind === "custom-part" && <CustomPartDialog chooser={open} onClose={closeDialog}/>}
      {open?.kind === "mounting" && <MountingDialog part={open.part} onClose={closeDialog}/>}
      {open?.kind === "pin-names" && <PinNamesDialog part={open.part} onClose={closeDialog}/>}
      {open?.kind === "hole-names" && <HoleNamesDialog onClose={closeDialog}/>}
      {open?.kind === "ic-editor" && <IcEditorDialog type={open.type} editing={open.editing} {...editorProps}/>}
      {open?.kind === "custom-module" && <CustomModuleDialog editing={open.editing} {...editorProps}/>}
      {open?.kind === "custom-shape" && <CustomShapeDialog editing={open.editing} {...editorProps}/>}
      {open?.kind === "netlist-import" && <NetlistImportDialog imported={open.imported} onClose={closeDialog}/>}
      <AskDialog/>
    </>
  );
}
