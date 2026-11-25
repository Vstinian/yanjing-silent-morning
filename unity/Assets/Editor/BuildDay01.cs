using UnityEngine;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine.SceneManagement;
using System;
using System.IO;
using System.Collections.Generic;

public class BuildDay01 {
 [Serializable]public class Item{public string id,type,mat,symbol,group,route;public float[]pos,size,rotation;public bool bridge,door,node;}
 [Serializable]public class Cam{public string id;public float[]position,target;public float ortho;}
 [Serializable]public class Data{public Item[]objects;public Cam[]cameras;}
 static Dictionary<string,Material> mats=new Dictionary<string,Material>();
 static Vector3 V(float[]v){return new Vector3(v[0],v[1],v[2]);}
 static Material Mat(string key){if(mats.ContainsKey(key))return mats[key];var colors=new Dictionary<string,string>{{"sand","#F0CCB9"},{"wall","#DF8B79"},{"stone","#E6D6C5"},{"roof","#658891"},{"ink","#293747"},{"accent","#D95756"},{"paper","#FFF4DB"},{"wind","#88B5AC"},{"ring","#E4BD6B"},{"stop","#8495B8"},{"floor","#ECC3AD"}};var m=new Material(Shader.Find("Yanjing/Day01InkToon"));Color c;ColorUtility.TryParseHtmlString(colors.ContainsKey(key)?colors[key]:"#FFFFFF",out c);m.color=c;m.name="MAT_"+key;AssetDatabase.CreateAsset(m,"Assets/ArtDay01/Generated/"+m.name+".mat");mats[key]=m;return m;}
 static Mesh Roof(float[]s){float w=s[0],h=s[1],d=s[2];var verts=new List<Vector3>();foreach(float z in new[]{-d/2,d/2}){verts.Add(new Vector3(-w/2,h*.18f,z));verts.Add(new Vector3(-w*.38f,0,z));verts.Add(new Vector3(0,h,z));verts.Add(new Vector3(w*.38f,0,z));verts.Add(new Vector3(w/2,h*.18f,z));}var tri=new List<int>();for(int i=0;i<4;i++){tri.AddRange(new[]{i,i+5,i+1,i+1,i+5,i+6});}var m=new Mesh{name="Roof"};m.SetVertices(verts);m.SetTriangles(tri,0);m.RecalculateNormals();return m;}
 static void Symbol(GameObject parent,string id){var points=new List<Vector3>();if(id=="wind"){for(int i=0;i<=48;i++){float a=i*Mathf.PI*3/48;float r=.06f+.28f*i/48;points.Add(new Vector3(Mathf.Cos(a)*r,Mathf.Sin(a)*r,-.075f));}}else if(id=="ring"){points.AddRange(new[]{new Vector3(-.28f,.27f,-.075f),new Vector3(0,0,-.075f),new Vector3(.28f,.27f,-.075f),new Vector3(0,0,-.075f),new Vector3(0,-.3f,-.075f)});}else points.AddRange(new[]{new Vector3(-.3f,-.3f,-.075f),new Vector3(.3f,-.3f,-.075f),new Vector3(.3f,.3f,-.075f),new Vector3(-.3f,.3f,-.075f),new Vector3(-.3f,-.3f,-.075f)});var g=new GameObject("Symbol_"+id);g.transform.SetParent(parent.transform,false);g.transform.localScale=new Vector3(1/parent.transform.localScale.x,1/parent.transform.localScale.y,1/parent.transform.localScale.z);var lr=g.AddComponent<LineRenderer>();lr.useWorldSpace=false;lr.positionCount=points.Count;lr.SetPositions(points.ToArray());lr.widthMultiplier=.035f;lr.sharedMaterial=Mat("ink");}
 [MenuItem("Yanjing/Build Day 01 scene")]
 public static void Generate(){GenerateInternal(true);}
 public static void CreateSceneOnly(){GenerateInternal(false);}
 public static void CreateSceneInMemory(){GenerateInternal(false,false);}
 static void GenerateInternal(bool captureAndBuild,bool saveScene=true){
  EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);Directory.CreateDirectory("Assets/ArtDay01/Generated");mats.Clear();var data=JsonUtility.FromJson<Data>(File.ReadAllText("Assets/ArtDay01/layout.json"));var root=new GameObject("YANJING_DAY01");var bridges=new GameObject("BRIDGES");bridges.transform.parent=root.transform;var groups=new Dictionary<string,Transform>();
  foreach(var o in data.objects){GameObject g;if(o.type=="roof"){g=new GameObject(o.id);g.AddComponent<MeshFilter>().sharedMesh=Roof(o.size);g.AddComponent<MeshRenderer>();}else g=GameObject.CreatePrimitive(o.type=="sphere"?PrimitiveType.Sphere:o.type=="cylinder"?PrimitiveType.Cylinder:PrimitiveType.Cube);g.name=o.id;g.transform.position=V(o.pos);if(o.type!="roof")g.transform.localScale=o.type=="cylinder"?new Vector3(o.size[0]*2,o.size[1]/2,o.size[2]*2):V(o.size);if(o.rotation!=null)g.transform.eulerAngles=V(o.rotation);g.GetComponent<Renderer>().sharedMaterial=Mat(o.mat);g.transform.parent=o.bridge?bridges.transform:root.transform;
   if(o.group!=null){if(!groups.ContainsKey(o.group)){var pg=new GameObject(o.group);pg.transform.parent=root.transform;if(o.group=="LION03")pg.transform.position=new Vector3(0,0,36.5f);if(o.group=="CUB01")pg.transform.position=new Vector3(-5.2f,0,28.3f);groups[o.group]=pg.transform;}g.transform.SetParent(groups[o.group],true);}
   if(o.id.StartsWith("LION03")||o.id.StartsWith("CUB01")||o.node||o.id.Contains("SYM_")||o.id.Contains("Blade")||o.type=="roof"){var c=g.GetComponent<Collider>();if(c)UnityEngine.Object.DestroyImmediate(c);}
   if(o.symbol!=null)Symbol(g,o.symbol);if(o.bridge)g.SetActive(false);
  }
  var player=GameObject.CreatePrimitive(PrimitiveType.Capsule);player.name="PLAYER_1p7m";UnityEngine.Object.DestroyImmediate(player.GetComponent<Collider>());player.transform.position=new Vector3(0,1,0);player.transform.localScale=new Vector3(.6f,.85f,.6f);player.GetComponent<Renderer>().sharedMaterial=Mat("accent");var cc=player.AddComponent<CharacterController>();cc.height=2;cc.radius=.5f;cc.stepOffset=.3f;
  var cams=new List<Camera>();foreach(var c in data.cameras){var g=new GameObject(c.id);var cam=g.AddComponent<Camera>();cam.transform.position=V(c.position);cam.transform.LookAt(V(c.target));cam.orthographic=true;cam.orthographicSize=c.ortho/3.2f;cam.farClipPlane=250;cam.backgroundColor=new Color(.514f,.812f,.82f);cam.clearFlags=CameraClearFlags.SolidColor;cam.enabled=cams.Count==0;cams.Add(cam);}
  var controller=root.AddComponent<Day01Controller>();controller.player=player.transform;controller.controller=cc;controller.cameras=cams.ToArray();RenderSettings.ambientLight=Color.white;
  Directory.CreateDirectory("Assets/Scenes");if(saveScene)EditorSceneManager.SaveScene(SceneManager.GetActiveScene(),"Assets/Scenes/Day01_Yanjing.unity");EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene("Assets/Scenes/Day01_Yanjing.unity",true)};PlayerSettings.companyName="YanjingPrototype";PlayerSettings.productName="Yanjing Day01 Art";PlayerSettings.defaultScreenWidth=1440;PlayerSettings.defaultScreenHeight=900;PlayerSettings.fullScreenMode=FullScreenMode.Windowed;AssetDatabase.SaveAssets();
  // Assertions are geometry / handoff checks, not surrogate gameplay claims.
  Physics.SyncTransforms();if(GameObject.Find("PLAYER_1p7m")==null||cams.Count!=4)throw new Exception("Missing player/cameras");if(bridges.transform.childCount!=4)throw new Exception("Expected 4 bridges");Debug.Log("DAY01_SCENE_GENERATED: "+data.objects.Length+" objects; 4 cameras; 4 disabled bridges");
  if(!captureAndBuild)return;
  string renders=Path.GetFullPath(Path.Combine(Application.dataPath,"../../../renders"));Directory.CreateDirectory(renders);
  foreach(var cam in cams){try{var rt=new RenderTexture(1600,1000,24);cam.targetTexture=rt;cam.Render();RenderTexture.active=rt;var tex=new Texture2D(1600,1000,TextureFormat.RGB24,false);tex.ReadPixels(new Rect(0,0,1600,1000),0,0);tex.Apply();File.WriteAllBytes(Path.Combine(renders,cam.name+"_unity.png"),tex.EncodeToPNG());cam.targetTexture=null;RenderTexture.active=null;UnityEngine.Object.DestroyImmediate(tex);UnityEngine.Object.DestroyImmediate(rt);}catch(Exception e){Debug.LogWarning("Snapshot unavailable: "+e.Message);}}
  string output=Path.GetFullPath(Path.Combine(Application.dataPath,"../../../playable/Yanjing_Day01.exe"));Directory.CreateDirectory(Path.GetDirectoryName(output));var report=BuildPipeline.BuildPlayer(EditorBuildSettings.scenes,output,BuildTarget.StandaloneWindows64,BuildOptions.Development);if(report.summary.result!=UnityEditor.Build.Reporting.BuildResult.Succeeded)throw new Exception("Build failed: "+report.summary.result);Debug.Log("DAY01_BUILD_SUCCESS "+output);
 }
}
