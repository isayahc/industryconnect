import { Suspense, lazy } from "react";
import { ClientOnly } from "@tanstack/react-router";
import SceneWire from "@/components/scene/SceneWire";

const SceneViewer = lazy(() => import("@/components/scene/SceneViewer"));

export default function ScenePreview({ scene, accent, height = 420, className = "", fullscreen = false, onSelectAsset, presenceRoom }) {
  return (
    <ClientOnly
      fallback={
        <div className={className} style={{ height }}>
          <SceneWire scene={scene} accent={accent} height={height} className="h-full w-full" />
        </div>
      }
    >
      <Suspense
        fallback={
          <div className={className} style={{ height }}>
            <SceneWire scene={scene} accent={accent} height={height} className="h-full w-full" />
          </div>
        }
      >
        <SceneViewer scene={scene} accent={accent} height={height} className={className} fullscreen={fullscreen} onSelectAsset={onSelectAsset} presenceRoom={presenceRoom} />
      </Suspense>
    </ClientOnly>
  );
}