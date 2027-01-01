import {useEffect, useState} from "react";
import {boardMovedOn, projectBuild, publishedFingerprint} from "../../features/build-posts/build-posts";
import {projectSaveVersion} from "../../features/project/current-project";
import {readProjectPost} from "../../features/project/project-store";
import {BUILDS_SITE} from "../../features/project/hosted-project";
import {POST_ID} from "../../project-file/build-post";
import {BuildPostState} from "../../state/BuildPostState";
import {ProjectState} from "../../state/ProjectState";
import {useEditor} from "../hooks/use-editor";
import {openDialog} from "../dialogs/dialog-store";
import {openPublishDialog} from "../posts/PublishDialog";
import {Icon} from "../components/Icon";
import {Menu, MenuControl, MenuItem, MenuLink} from "./Menu";
import type {OwnPost} from "../../project-file/build-post";

export function ProjectBuildMenu({control}: {control: MenuControl}) {
  const project = useEditor(() => ProjectState.current?.id);
  const post = useEditor(() => project ? projectBuild(project) : undefined);
  if (!project || post?.status === "removed") return null;
  if (!post) return <CopyMenu project={project} control={control}/>;
  return <BuildMenu key={project + ":" + post.id + ":" + post.revision} project={project} post={post} control={control}/>;
}

function CopyMenu({project, control}: {project: string; control: MenuControl}) {
  const source = readProjectPost(project).remixOf;
  const own = useEditor(() => BuildPostState.own?.posts.find(post => post.id === source));
  if (!source || !POST_ID.test(source) || own?.status === "removed") return null;
  return (
    <Menu control={control} label={"copy-" + project} className="menu build-menu build-copy"
      trigger={<>Copy<span className="build-label">&nbsp;of published build</span><Icon name="chevron-down"/></>}>
      <div className="build-menu-info">
        <strong>{own?.title ?? "Copy of published build"}</strong>
        <span>Edits here stay in this copy.</span>
      </div>
      {own && <MenuItem onClick={() => openDialog({kind: "original-build", postId: source})}>Open original project</MenuItem>}
      <MenuLink href={own?.url ?? BUILDS_SITE + "/" + source + "/"}>View published build <Icon name="external"/></MenuLink>
    </Menu>
  );
}

function BuildMenu({project, post, control}: {project: string; post: OwnPost; control: MenuControl}) {
  const [board, setBoard] = useState<string>();
  useEditor(projectSaveVersion);
  useEffect(() => {
    let current = true;
    void publishedFingerprint(project, post).then(value => {
      if (current) setBoard(value);
    }).catch(() => undefined);
    return () => { current = false; };
  }, [project, post]);
  const changed = board && boardMovedOn(project, board);
  const version = post.revision ?? 1;
  const comments = post.newComments ?? 0;
  const status = changed ? "Unpublished changes" : board ? "Published" : "Linked build";
  const news = comments ? comments + (comments === 1 ? " new comment" : " new comments") : "";
  return (
    <Menu control={control} label={"build-" + post.id} className={"menu build-menu" + (changed ? " changed" : "")}
      trigger={<>
        <span className="build-label">{status} · </span>v{version}
        {news && <span className="build-news" title={news} aria-label={news}>{comments}</span>}
        <Icon name="chevron-down"/>
      </>}>
      <div className="build-menu-info">
        <strong>{post.title}</strong>
        <span>{status} · v{version}</span>
      </div>
      <MenuLink href={post.url}>View public build <Icon name="external"/></MenuLink>
      <MenuItem onClick={() => openDialog({kind: "compare-build", postId: post.id})}>Compare with published version</MenuItem>
      <MenuItem onClick={() => openPublishDialog("menu", post.id)}>Review and publish changes</MenuItem>
      {version > 1 && <MenuLink href={post.url + "#versions"}>View version history</MenuLink>}
      <MenuLink href={post.url + "#comments"}>{news || "View comments"}</MenuLink>
    </Menu>
  );
}
