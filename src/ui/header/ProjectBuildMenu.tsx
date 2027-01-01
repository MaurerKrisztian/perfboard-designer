import {useEffect, useState} from "react";
import {boardMovedOn, projectBuild, publishedFingerprint} from "../../features/build-posts/build-posts";
import {projectSaveVersion} from "../../features/project/current-project";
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
  if (!project || !post || post.status === "removed") return null;
  return <BuildMenu key={project + ":" + post.id + ":" + post.revision} project={project} post={post} control={control}/>;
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
