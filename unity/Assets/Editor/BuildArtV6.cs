using UnityEngine;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine.SceneManagement;
using System;
using System.IO;
using System.Collections.Generic;
using System.Linq;

public static class BuildArtV6 {
 [Serializable]public class Placement {public string id,asset;public float[]position_unity,scale_blender;public float rotation_blender_z;public int visible_camera_mask;}
 [Serializable]public class PlacementFile {public Placement[]placements;public CameraInfo[]cameras;}
 [Serializable]public class CameraInfo {public string id;public float[]position,target;public float ortho;}
 const string Base="Assets/ArtV6/";
 static Dictionary<string,Material> materials=new Dictionary<string,Material>();
 static Dictionary<string,string> palette=new Dictionary<string,string>{{"wall","#B8B49E"},{"wood","#B45F4D"},{"floor","#F0D9AF"},{"stone","#E1D1B0"},{"roof","#48546D"},{"ink","#293044"},{"paper","#F3E4C8"},{"accent","#C8664B"},{"gold","#D4A64D"},{"wind","#9DAFA9"},{"stop","#78879A"},{"sky","#A6C3CF"},{"hatch","#697285"},{"rock","#ACAA91"},{"rock_light","#B3AC94"},{"rock_dark","#A0A08E"},{"strata","#C9B894"},{"rock_ink","#7E8292"},{"bg_wall","#9FB3B8"},{"bg_stone","#CFCEBA"},{"bg_peach","#CAA896"},{"bg_wood","#A17D75"},{"bg_roof","#8598AA"},{"bg_ink","#839BAB"},{"bg_hatch","#9BACB7"},{"bg_cliff","#ABC3D3"},{"bg_cliff_light","#BCCFDD"},{"bg_cliff_dark","#9FB9CD"},{"sand","#F0D9AF"}};
 static Material Surface(Material imported){string key=palette.Keys.OrderByDescending(k=>k.Length).FirstOrDefault(k=>imported.name.Contains("MAT_"+k))??"stone";if(materials.ContainsKey(key))return materials[key];var shader=Shader.Find("Yanjing/ArtV6Surface");if(!shader)throw new Exception("ArtV6Surface shader not found");var m=new Material(shader){name="ArtV6_"+key};Color c;ColorUtility.TryParseHtmlString(palette[key],out c);m.color=c;m.SetFloat("_TintFloor",key=="gold"?.74f:key=="wood"?.5f:0f);m.SetFloat("_InkOnly",key.EndsWith("ink")||key.EndsWith("hatch")?1:0);m.SetFloat("_Background",key.StartsWith("bg_")?1:0);m.SetFloat("_Rock",key.StartsWith("rock")||key=="strata"?1:0);AssetDatabase.CreateAsset(m,Base+"Generated/Materials/"+m.name+".mat");materials[key]=m;return m;}
 static Transform Find(Transform parent,string name){return parent.GetComponentsInChildren<Transform>(true).FirstOrDefault(t=>t.name==name);}
 static void DisableOldVisual(Transform root){if(!root)return;foreach(var r in root.GetComponentsInChildren<Renderer>(true))r.enabled=false;}
 static GameObject CreatePrefab(string id){var source=AssetDatabase.LoadAssetAtPath<GameObject>((id=="ENV_MOUNTAIN_FOUNDATION"?Base+"Models/":"Assets/ArtV4/Models/")+id+".fbx");if(!source)throw new Exception("Model import missing "+id);var root=new GameObject(id);var model=(GameObject)PrefabUtility.InstantiatePrefab(source);model.name="Model";model.transform.SetParent(root.transform,false);
  foreach(var c in root.GetComponentsInChildren<Collider>(true))UnityEngine.Object.DestroyImmediate(c);
  foreach(var r in root.GetComponentsInChildren<Renderer>(true)){r.sharedMaterials=r.sharedMaterials.Select(Surface).ToArray();if(r.sharedMaterials.All(m=>m.name.EndsWith("_hatch")))r.enabled=false;}
  if(id=="CHR_STONE_LION"){var nose=Find(model.transform,"Nose");if(nose&&root.transform.InverseTransformPoint(nose.GetComponent<Renderer>().bounds.center).z<0)model.transform.localRotation=Quaternion.Euler(0,180,0);}
  if(id.StartsWith("PROP_SIGN")){var symbol=model.GetComponentsInChildren<Renderer>(true).FirstOrDefault(r=>r.name.StartsWith("Symbol_"));if(symbol&&root.transform.InverseTransformPoint(symbol.bounds.center).z>0)model.transform.localRotation=Quaternion.Euler(0,180,0);}
  var prefab=PrefabUtility.SaveAsPrefabAsset(root,Base+"Generated/Prefabs/"+id+".prefab");UnityEngine.Object.DestroyImmediate(root);return prefab;
 }
 [MenuItem("Yanjing/Build V6 flat-color scene")]
 public static void Generate(){GenerateScene();}
 public static void GenerateAndBuild(){GenerateScene();Capture();string output=Path.GetFullPath(Path.Combine(Application.dataPath,"../../playable/Yanjing_ArtV6.exe"));Directory.CreateDirectory(Path.GetDirectoryName(output));var r=BuildPipeline.BuildPlayer(EditorBuildSettings.scenes,output,BuildTarget.StandaloneWindows64,BuildOptions.Development);if(r.summary.result!=UnityEditor.Build.Reporting.BuildResult.Succeeded)throw new Exception("Build failed: "+r.summary.result);Debug.Log("V6_BUILD_SUCCESS "+output);}
 public static void GenerateScene(){
  Directory.CreateDirectory(Base+"Generated/Materials");Directory.CreateDirectory(Base+"Generated/Prefabs");materials.Clear();BuildDay01.CreateSceneInMemory();
  var logic=UnityEngine.Object.FindFirstObjectByType<Day01Controller>();var layout=JsonUtility.FromJson<BuildDay01.Data>(File.ReadAllText("Assets/ArtDay01/layout.json"));var artLayout=JsonUtility.FromJson<PlacementFile>(File.ReadAllText(Base+"scene_placements.json"));var placements=artLayout.placements;
  var legacy=GameObject.Find("YANJING_DAY01").transform;foreach(var renderer in legacy.GetComponentsInChildren<Renderer>(true))renderer.sharedMaterials=renderer.sharedMaterials.Select(Surface).ToArray();
  foreach(var item in layout.objects){bool keep=item.id.Contains("Floor")||item.id.Contains("Pier")||item.id.Contains("Parapet")||item.node||item.id=="GATE03_Door"||item.id=="STOP01_Track"||item.id.StartsWith("LANTERN")||item.id=="RELIEF03_Board";if(!keep)DisableOldVisual(Find(legacy,item.id));}
  var artRoot=new GameObject("ART_V6");var prefabs=new Dictionary<string,GameObject>();var visuals=new Dictionary<string,GameObject>();
  foreach(string id in placements.Select(p=>p.asset).Distinct())prefabs[id]=CreatePrefab(id);Find(legacy,"GATE03_Door").GetComponent<Renderer>().sharedMaterial=materials["wood"];
  foreach(var p in placements){var visual=(GameObject)PrefabUtility.InstantiatePrefab(prefabs[p.asset]);visual.name="Visual_"+p.id;visual.transform.SetParent(artRoot.transform,false);visual.transform.position=new Vector3(p.position_unity[0],p.position_unity[1],p.position_unity[2]);visual.transform.rotation=Quaternion.Euler(0,-p.rotation_blender_z*Mathf.Rad2Deg,0);visual.transform.localScale=new Vector3(p.scale_blender[0],p.scale_blender[2],p.scale_blender[1]);
   Transform host=null;if(p.id.StartsWith("P01_BRIDGE")||p.id.StartsWith("P03_BRIDGE"))host=GameObject.Find("BRIDGES").transform.Find(p.id);else if(p.id=="LION03"||p.id=="CUB01")host=Find(legacy,p.id);if(host)visual.transform.SetParent(host,true);visuals[p.id]=visual;
  }
  for(int i=0;i<logic.cameras.Length;i++){var c=artLayout.cameras[i];logic.cameras[i].transform.position=new Vector3(c.position[0],c.position[1],c.position[2]);logic.cameras[i].transform.LookAt(new Vector3(c.target[0],c.target[1],c.target[2]));logic.cameras[i].orthographicSize=c.ortho/3.2f;logic.cameras[i].backgroundColor=new Color(166/255f,195/255f,207/255f);}
  var driver=artRoot.AddComponent<Day02ArtDriver>();driver.logic=logic;driver.windRotor=Find(visuals["WIND01"].transform,"Rotor_Pivot");driver.windFlag=Find(visuals["WIND01"].transform,"Flag_Pivot");driver.bellPivot=Find(visuals["BELL01"].transform,"BellBody_Pivot");driver.towerBell=Find(visuals["TOWER03"].transform,"TowerBell_Pivot");driver.lionVisual=visuals["LION03"].transform;driver.cubLogical=Find(legacy,"CUB01");
  driver.alwaysOpenHinges=new[]{"SC01_EntryFrame","SC01_ExitFrame"}.SelectMany(id=>new[]{Find(visuals[id].transform,"DoorHinge_L"),Find(visuals[id].transform,"DoorHinge_R")}).ToArray();driver.courtHinges=new[]{Find(visuals["SC02_ExitGate"].transform,"DoorHinge_L"),Find(visuals["SC02_ExitGate"].transform,"DoorHinge_R")};driver.finalCameraCutaway=visuals.Where(k=>k.Key=="SC02_ExitGate"||k.Key.StartsWith("SC02_BackWall")||k.Key.StartsWith("SC03_SideWall_13")).Select(k=>k.Value).ToArray();driver.artRenderers=artRoot.GetComponentsInChildren<Renderer>(true);driver.cameraCutaways=placements.Select(p=>new ArtCameraCutaway{visual=visuals[p.id],visibleMask=p.visible_camera_mask}).ToArray();
  logic.observationCards=new[]{"wind","ring","stop"}.Select(LoadObservationCard).ToArray();
  if(logic.observationCards.Any(t=>!t))throw new Exception("Journal observation card import missing");
  ConfigureLighting();ConfigurePlayer(logic);ConfigureBackdrop(logic);logic.Initialize();driver.Initialize();driver.Apply(0,0);legacy.gameObject.AddComponent<Day02Acceptance>();
  string scenePath="Assets/Scenes/ArtV6_Yanjing.unity";EditorSceneManager.SaveScene(SceneManager.GetActiveScene(),scenePath);EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene(scenePath,true)};PlayerSettings.productName="Yanjing Silent Morning";QualitySettings.antiAliasing=4;AssetDatabase.SaveAssets();Validate(visuals,logic,driver);Debug.Log("V6_SCENE_READY "+visuals.Count+" visual instances; "+prefabs.Count+" model prefabs");
 }
 static Texture2D LoadObservationCard(string id){
  string path="Assets/Resources/Day3/"+id+".png";var importer=AssetImporter.GetAtPath(path) as TextureImporter;
  if(!importer)throw new Exception("Journal card has no texture importer: "+path);
  Debug.Log("JOURNAL_IMPORT: "+id+" main="+AssetDatabase.LoadMainAssetAtPath(path)?.GetType()+" shape="+importer.textureShape+" type="+importer.textureType);
  importer.textureType=TextureImporterType.Default;importer.textureShape=TextureImporterShape.Texture2D;importer.npotScale=TextureImporterNPOTScale.None;importer.mipmapEnabled=false;importer.sRGBTexture=true;importer.textureCompression=TextureImporterCompression.Uncompressed;importer.SaveAndReimport();
  return AssetDatabase.LoadAssetAtPath<Texture2D>(path);
 }
 static void Validate(Dictionary<string,GameObject> visuals,Day01Controller logic,Day02ArtDriver driver){if(visuals.Count!=47)throw new Exception("Expected 47 visuals");if(!driver.windRotor||!driver.bellPivot||!driver.towerBell||driver.courtHinges.Any(h=>!h))throw new Exception("Missing animated nodes");var bridges=GameObject.Find("BRIDGES").transform;foreach(Transform b in bridges){if(b.gameObject.activeSelf)throw new Exception("Bridge must initially be hidden");if(!b.GetComponent<Collider>()||b.GetComponentsInChildren<Renderer>(true).Length<2)throw new Exception("Bridge host lost collision or model");}if(visuals["LION03"].transform.parent.name!="LION03")throw new Exception("Lion not bound to path root");}
 static void Capture(){var logic=UnityEngine.Object.FindFirstObjectByType<Day01Controller>();var art=UnityEngine.Object.FindFirstObjectByType<Day02ArtDriver>();string folder=Path.GetFullPath(Path.Combine(Application.dataPath,"../../validation/v6-unity"));Directory.CreateDirectory(folder);for(int i=0;i<logic.cameras.Length;i++){logic.InspectCamera(i);art.Apply(0,0);Camera cam=logic.cameras[i];var rt=new RenderTexture(1856,850,24){antiAliasing=4};cam.targetTexture=rt;cam.Render();RenderTexture.active=rt;var tex=new Texture2D(1856,850,TextureFormat.RGB24,false);tex.ReadPixels(new Rect(0,0,1856,850),0,0);tex.Apply();File.WriteAllBytes(Path.Combine(folder,cam.name+".png"),tex.EncodeToPNG());RenderTexture.active=null;cam.targetTexture=null;UnityEngine.Object.DestroyImmediate(rt);UnityEngine.Object.DestroyImmediate(tex);}logic.InspectCamera(0);art.Apply(0,0);}
 static void ConfigureBackdrop(Day01Controller logic){
  var root=new GameObject("V6_PAINTED_CITY");var controller=root.AddComponent<PaintedBackdropController>();controller.cameras=logic.cameras;
  controller.plates=new[]{"stage01_city","stage02_city","stage03_city"}.Select(n=>AssetDatabase.LoadAssetAtPath<Texture2D>(Base+"Backgrounds/"+n+".png")).ToArray();
  if(controller.plates.Any(t=>!t))throw new Exception("Missing registered backdrop texture");
  var quad=GameObject.CreatePrimitive(PrimitiveType.Quad);quad.name="Registered_Background_Plane";quad.transform.SetParent(root.transform,false);UnityEngine.Object.DestroyImmediate(quad.GetComponent<Collider>());
  var shader=Shader.Find("Yanjing/PaintedBackground");if(!shader)throw new Exception("Missing background shader");
  var material=new Material(shader){name="V6_Painted_Background"};AssetDatabase.CreateAsset(material,Base+"Generated/Materials/V6_Painted_Background.mat");
  material.SetFloat("_Desaturation",.06f);material.SetFloat("_Haze",.025f);controller.backdrop=quad.GetComponent<Renderer>();controller.backdrop.sharedMaterial=material;controller.ApplyCamera(logic.cameras[0]);
 }

 static void ConfigureLighting(){var ob=new GameObject("V6_Morning_Sun");var sun=ob.AddComponent<Light>();sun.type=LightType.Directional;sun.color=Color.white;sun.intensity=1;sun.shadows=LightShadows.Hard;sun.shadowStrength=1;sun.shadowBias=.035f;sun.shadowNormalBias=.1f;sun.shadowResolution=UnityEngine.Rendering.LightShadowResolution.VeryHigh;ob.transform.rotation=Quaternion.LookRotation(-new Vector3(-.5f,.8f,-.35f));QualitySettings.shadows=ShadowQuality.All;QualitySettings.shadowDistance=150;QualitySettings.shadowCascades=2;}
 static void ConfigurePlayer(Day01Controller logic){PainterInstaller.Configure(logic);}

}
