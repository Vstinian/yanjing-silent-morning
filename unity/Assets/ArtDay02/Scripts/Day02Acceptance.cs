using UnityEngine;
using System;
using System.Collections;
using System.IO;
using System.Linq;
// Runs only when the built player is explicitly started with -artAcceptance.
public class Day02Acceptance:MonoBehaviour {
 IEnumerator Start(){if(!Environment.GetCommandLineArgs().Contains("-artAcceptance"))yield break;yield return null;var logic=GetComponent<Day01Controller>();var art=FindFirstObjectByType<Day02ArtDriver>();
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
 void Fail(string reason){Debug.LogError("DAY02_RUNTIME_ACCEPTANCE_FAILED: "+reason);Application.Quit(1);throw new Exception(reason);}
}
