# Brainwave+ intro for Unity

The Brainwave+ intro (one spark, then the word, then the neuron network) as a live 3D scene for VR, plus the original video and web code.

![The network wrapped round the viewer](preview.jpg)

*Rendered in a browser from the Unity shaders' shared code, not captured in Unity.*

| Folder | What it is |
| --- | --- |
| `unity/` | The Unity package |
| `video/intro.mp4` | The original intro: 1600×900, 30 fps, 17.2 s, silent |
| `web/` | The original WebGPU intro (`spark.js`) and the code that lays out the network |
| `tools/` | Regenerates the Unity data from the web code |

## Status

**This has not been opened in Unity yet.** It was written on a computer without Unity. What was checked:

- The HLSL compiles with Microsoft's D3D compiler, using stand-ins for Unity's own include files.
- The C# compiles against stand-ins for the Unity API.
- The shared shader code was rendered in Chrome and compared with the original intro.

Stereo rendering, headset performance and the Unity import itself are still to be tested.

## Set up

You need Unity 2022.3 or newer (Unity 6 is the better choice) and a project that uses **URP**. Git must be installed on that computer.

1. Open **Window > Package Manager**, choose **+ > Install package from git URL** (in older versions, **Add package from git URL**), and paste:

   ```
   https://github.com/aishki/brainwave-intro-unity.git?path=/unity
   ```

2. In your scene, choose **GameObject > Brainwave > Intro**. It is placed ahead of the main camera.
3. Press Play.

Select the object to see its guides: the purple box is the word, and the blue ball is where the viewer's eyes should be. If the viewer starts somewhere else, move the object so that the ball lines up with their head.

To edit the package, clone this repo and use **Install package from disk** with `unity/package.json`.

## Timeline

| Seconds | What happens |
| --- | --- |
| 0 | The first spark |
| 2.5–8.2 | Sparks spread into the word |
| 8.2 | The word is formed (`onWordFormed`) |
| 11.2 | The word breaks apart |
| 16.4 | The network has settled (`onNetworkSettled`) and keeps moving |

## Settings that matter in VR

- **Metres Per Unit** sets the size. At 2, the word is 6 m wide and about 3.5 m away.
- **Wrap Degrees** bends the network round the viewer. 0 keeps it flat, as in the video.
- **Cinematic Pull Back** copies the video's camera move. It is off because moving the whole scene in a headset can cause motion sickness. Turn it on for a monitor or a recording.
- **Show Nebula** can be turned off for passthrough or your own room.
- **Bloom** is the halo round each gem. No post-processing is needed. If you add URP's Bloom, lower this.

If the frame rate is low, reduce **Bloom**, **Glow**, **Fibre Segments** and **Fibre Fraction**, and turn off **Show Nebula**. The overlapping glows and the full-screen nebula are the most likely costs on a standalone headset.

## Using the network as a menu

The network has 15 large hub gems. Each can stand for a course:

```csharp
using BrainwaveIntro;
using UnityEngine;

public class CourseHubs : MonoBehaviour
{
    public BrainwaveIntroPlayer intro;
    public Transform[] courseLabels;   // up to intro.HubCount

    // Connect this to the intro's onNetworkSettled event.
    public void ShowCourses()
    {
        foreach (Transform label in courseLabels) label.gameObject.SetActive(true);
    }

    void LateUpdate()
    {
        for (int i = 0; i < courseLabels.Length && i < intro.HubCount; i++)
            courseLabels[i].position = intro.GetHubPosition(i);
    }
}
```

The gems are drawn by shaders and have no colliders. For selection, put a collider on your label object. `GetHubRadius(i)` gives the gem's size in metres.

You can also call `Play()`, `Pause()`, `Resume()`, `Seek(seconds)` and `Skip()`. Turn on `holdWord` to wait on the word, for example until the viewer presses a button.

## What differs from the original

- The gem, curve and dust positions, the timing and the motion use the original's data and formulas.
- The video's camera move is off and the network is wrapped. Set **Wrap Degrees** to 0 and turn on **Cinematic Pull Back** to get closer to the video.
- Bloom is a halo on each gem instead of a blur of the whole picture, so hubs look less blown out.
- The nebula surrounds the viewer, so its clouds have different shapes.
- The edge darkening and film grain are left out.

## Running the web version

Browsers won't load it straight from disk, so serve the folder and open `/web/` in desktop Chrome:

```
npx serve .
```

The original lettering uses a licensed font that is not included, so the web version falls back to a system font. The video and the Unity data already have the original lettering.

To make the Unity data again with another word or font:

```
node tools/export-network.mjs "Brainwave+" path/to/font.woff2
```

## Licences

`web/spark.js` includes vgpu, which is under the MIT licence. See `THIRD_PARTY_NOTICES.md`. No licence is granted for the rest of this repo.
