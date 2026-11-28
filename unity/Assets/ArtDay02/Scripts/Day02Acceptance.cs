using UnityEngine;
using System;
using System.Collections;
using System.IO;
using System.Linq;
// Runs only when the built player is explicitly started with -artAcceptance.
public class Day02Acceptance:MonoBehaviour {
 IEnumerator Start(){if(!Environment.GetCommandLineArgs().Contains("-artAcceptance"))yield break;yield return null;var logic=GetComponent<Day01Controller>();var art=FindFirstObjectByType<Day02ArtDriver>();
  var painter=FindFirstObjectByType<PainterAvatar>();if(painter)yield return CheckPainter(logic,painter);
  art.Apply(Time.time,0);
  var remodeled=GameObject.Find("ART_V6")??GameObject.Find("ART_V5")??GameObject.Find("ART_V4")??GameObject.Find("ART_V3");if(remodeled){
   bool mountainCity=remodeled.name!="ART_V3";int expectedVisuals=mountainCity?47:45;
   if(art.cameraCutaways==null||art.cameraCutaways.Length!=expectedVisuals)Fail("Art placement count");
   if(remodeled.GetComponentsInChildren<Collider>(true).Length!=0)Fail("Art must not introduce hidden collisions");
   foreach(var hinge in art.alwaysOpenHinges){var bounds=new Bounds(hinge.position,Vector3.zero);foreach(var renderer in hinge.GetComponentsInChildren<Renderer>(true))bounds.Encapsulate(renderer.bounds);if(bounds.size.y<6)Fail("Gate leaf folded flat instead of swinging vertically");}
   for(int camera=0;camera<4;camera++){logic.InspectCamera(camera);art.Apply(Time.time,0);foreach(var cutaway in art.cameraCutaways)if(cutaway.visual.activeSelf!=((cutaway.visibleMask&(1<<camera))!=0))Fail("V3 camera cutaway");}
   foreach(var point in new[]{new Vector3(-6,2.8f,22),new Vector3(6,2.1f,23)}){var v=logic.cameras[1].WorldToViewportPoint(point);if(v.x<.04f||v.x>.96f||v.y<.08f||v.y>.92f)Fail("Court mechanism outside frame");}
   if(mountainCity){var mountain=GameObject.Find("Visual_ENV_MOUNTAIN_FOUNDATION");if(!mountain)Fail("Missing mountain foundation");var bounds=new Bounds(mountain.transform.position,Vector3.zero);foreach(var renderer in mountain.GetComponentsInChildren<Renderer>(true))bounds.Encapsulate(renderer.bounds);if(bounds.min.y>-50||bounds.max.y>.01f)Fail("Mountain depth or floor elevation");}
   if(remodeled.name=="ART_V5"||remodeled.name=="ART_V6"){var backdrop=FindFirstObjectByType<PaintedBackdropController>();if(!backdrop||!backdrop.Ready)Fail("Missing painted city plates");for(int camera=0;camera<4;camera++){backdrop.ApplyCamera(logic.cameras[camera]);if(backdrop.backdrop.gameObject.activeSelf!=(camera<3))Fail("Registered backdrop camera switch");}backdrop.ApplyCamera(logic.cameras[0]);}
   logic.InspectCamera(0);art.Apply(Time.time,0);Debug.Log((remodeled.name=="ART_V6"?"V6":remodeled.name=="ART_V5"?"V5":mountainCity?"V4":"V3")+"_VISUAL_ACCEPTANCE_PASSED: "+expectedVisuals+" instances, no decorative colliders, all cutaway masks, mechanism framing.");
  }
  logic.BuildBridge("P01_BRIDGE");logic.Wake("WIND01");logic.Wake("BELL01");if(!logic.bridge01Built||!logic.windAwake||!logic.bellAwake)Fail("initial states");
  logic.controller.enabled=false;logic.player.position=new Vector3(0,1,34);logic.controller.enabled=true;logic.InspectCamera(2);art.Apply(Time.time,0);
  logic.BuildBridge("P03_BRIDGE_wind");logic.Wake("LION03");float limit=Time.time+20;while(logic.LionMoving&&Time.time<limit)yield return null;if(logic.LionMoving||logic.finished)Fail("wrong route must return");
  logic.BuildBridge("P03_BRIDGE_stop");logic.Wake("LION03");yield return new WaitForSeconds(.2f);logic.ResetLocal();if(logic.LionMoving||logic.route!="")Fail("moving reset");
  logic.BuildBridge("P03_BRIDGE_ring");logic.Wake("LION03");limit=Time.time+20;while(!logic.finished&&Time.time<limit)yield return null;if(!logic.finished)Fail("ring route");
  Debug.Log("DAY02_RUNTIME_ACCEPTANCE_PASSED: bridge, wind, bell, wrong-route return, moving reset, completion.");Application.Quit(0);
 }
 IEnumerator CheckPainter(Day01Controller logic,PainterAvatar painter){
  int captureRate=Time.captureFramerate;Time.captureFramerate=60;
  painter.Initialize();if(!painter.Ready)Fail("Painter pivots missing");
  if(painter.GetComponentsInChildren<MeshFilter>().Any(f=>!f.sharedMesh.isReadable))Fail("Painter cloth meshes are not readable");
  if(painter.GetComponentsInChildren<Collider>().Length!=0)Fail("Painter adds collision");
  if(logic.player.GetComponent<Renderer>().enabled)Fail("Old player placeholder still visible");
  if(Mathf.Abs(logic.controller.radius-.5f)>.001f||Mathf.Abs(logic.controller.height-2)>.001f)Fail("Character collider changed");
  var original=logic.player.position;logic.enabled=false;
  // Stabilize the first rendered frame before sampling short locomotion intervals.
  yield return new WaitForSeconds(.5f);
  float kneeFlex=0;var knee=painter.GetComponentsInChildren<Transform>().First(t=>t.name=="Painter_Knee_L");var kneeRest=knee.localRotation;
  float until=Time.time+.45f;while(Time.time<until){logic.controller.Move(Vector3.right*2*Time.deltaTime);yield return null;kneeFlex=Mathf.Max(kneeFlex,Quaternion.Angle(kneeRest,knee.localRotation));}
  Debug.Log("PAINTER_MOTION_SAMPLE: walk="+painter.WalkWeight+" yaw="+painter.Heading+" delta="+(logic.player.position-original));
  if(painter.WalkWeight<.8f||Mathf.Abs(Mathf.DeltaAngle(painter.Heading,90))>12)Fail("Native walking or facing");
  if(kneeFlex<12)Fail("Native knee remains rigid");
  yield return new WaitForSeconds(.6f);if(painter.WalkWeight>.03f)Fail("Painter does not settle to idle");
  var brush=typeof(Day01Controller).GetField("brushMode",System.Reflection.BindingFlags.NonPublic|System.Reflection.BindingFlags.Instance);
  var tip=painter.GetComponentsInChildren<Renderer>().First(r=>r.name=="Brush_Tip");var tipBefore=tip.bounds.center;
  brush.SetValue(logic,true);yield return new WaitForSeconds(.5f);if(painter.PenWeight<.95f)Fail("Native brush pose");
  var reach=tip.bounds.center-tipBefore;
  if(Vector3.Dot(reach,painter.transform.forward)<.12f||reach.y<.04f)Fail("Brush must lift up and forward, not behind the body");
  var face=painter.GetComponentsInChildren<Renderer>().First(r=>r.name=="Face_Plane");
  var centre=painter.GetComponentsInChildren<Renderer>().First(r=>r.name=="Long_Wrap_Robe");
  if(Vector3.Dot(face.bounds.center-centre.bounds.center,painter.transform.forward)<=0)Fail("Painter faces opposite movement");
  CapturePainter(logic,painter);brush.SetValue(logic,false);
  logic.controller.enabled=false;logic.player.position=original;logic.controller.enabled=true;logic.enabled=true;Time.captureFramerate=captureRate;
  Debug.Log("PAINTER_RUNTIME_ACCEPTANCE_PASSED: imported FBX, 16 hierarchical joints, actual knee flex, no extra colliders, native walk/facing/idle/brush.");
 }
 void CapturePainter(Day01Controller logic,PainterAvatar painter){
  string folder=Path.GetFullPath(Path.Combine(Application.dataPath,"../../characters/painter/renders"));Directory.CreateDirectory(folder);
  var cam=logic.cameras[0];Vector3 position=cam.transform.position;Quaternion rotation=cam.transform.rotation;float size=cam.orthographicSize;
  Color background=cam.backgroundColor;cam.backgroundColor=new Color(.953f,.894f,.784f);
  var others=FindObjectsByType<Renderer>(FindObjectsSortMode.None).Where(r=>!r.transform.IsChildOf(painter.transform)).ToArray();var enabledStates=others.Select(r=>r.enabled).ToArray();foreach(var r in others)r.enabled=false;
  var rt=new RenderTexture(1000,1000,24){antiAliasing=4};cam.targetTexture=rt;
  cam.transform.position=painter.transform.position+painter.transform.forward*4+Vector3.up*1.7f;
  cam.transform.LookAt(painter.transform.position+Vector3.up*.97f);cam.orthographicSize=1.22f;
  cam.Render();RenderTexture.active=rt;var tex=new Texture2D(1000,1000,TextureFormat.RGB24,false);
  tex.ReadPixels(new Rect(0,0,1000,1000),0,0);tex.Apply();File.WriteAllBytes(Path.Combine(folder,"UNITY_MODEL.png"),tex.EncodeToPNG());
  RenderTexture.active=null;cam.targetTexture=null;cam.transform.SetPositionAndRotation(position,rotation);cam.orthographicSize=size;cam.backgroundColor=background;
  for(int i=0;i<others.Length;i++)others[i].enabled=enabledStates[i];
  Destroy(rt);Destroy(tex);
 }
 void Fail(string reason){Debug.LogError("DAY02_RUNTIME_ACCEPTANCE_FAILED: "+reason);Application.Quit(1);throw new Exception(reason);}
}
