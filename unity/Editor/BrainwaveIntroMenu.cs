using UnityEditor;
using UnityEngine;

namespace BrainwaveIntro.Editor
{
    static class BrainwaveIntroMenu
    {
        // Adds the intro straight ahead of the main camera, at eye height.
        [MenuItem("GameObject/Brainwave/Intro", false, 10)]
        static void Create()
        {
            GameObject go = new GameObject("Brainwave Intro");
            BrainwaveIntroPlayer intro = go.AddComponent<BrainwaveIntroPlayer>();
            Camera cam = Camera.main;
            Vector3 eye = cam != null ? cam.transform.position : new Vector3(0f, 1.6f, 0f);
            if (eye.y < 0.5f) eye.y += 1.6f;   // XR rigs rest on the floor until a headset is tracking
            Vector3 ahead = cam != null ? Vector3.ProjectOnPlane(cam.transform.forward, Vector3.up) : Vector3.forward;
            if (ahead.sqrMagnitude < 0.01f) ahead = Vector3.forward;
            go.transform.rotation = Quaternion.LookRotation(ahead);
            go.transform.position += eye - intro.ViewerPosition;
            Undo.RegisterCreatedObjectUndo(go, "Create Brainwave Intro");
            Selection.activeGameObject = go;
        }
    }
}
