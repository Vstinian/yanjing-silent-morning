using UnityEngine;
using System;
using System.Collections;
using System.IO;
using System.Linq;
// Runs only when the built player is explicitly started with -artAcceptance.
public class Day02Acceptance:MonoBehaviour {
 IEnumerator Start(){if(!Environment.GetCommandLineArgs().Contains("-artAcceptance"))yield break;yield return null;var logic=GetComponent<Day01Controller>();var art=FindFirstObjectByType<Day02ArtDriver>();
  art.Apply(Time.time,0);for(int i=0;i<art.alwaysOpenHinges.Length;i++)if(Mathf.Abs(Mathf.DeltaAngle(art.alwaysOpenHinges[i].localEulerAngles.y,i%2==0?-90:90))>1)Fail("door rotation applied twice");
  logic.BuildBridge("P01_BRIDGE");logic.Wake("WIND01");logic.Wake("BELL01");if(!logic.bridge01Built||!logic.windAwake||!logic.bellAwake)Fail("initial states");
  logic.controller.enabled=false;logic.player.position=new Vector3(0,1,34);logic.controller.enabled=true;logic.InspectCamera(2);art.Apply(Time.time,0);
  logic.BuildBridge("P03_BRIDGE_wind");logic.Wake("LION03");float limit=Time.time+20;while(logic.LionMoving&&Time.time<limit)yield return null;if(logic.LionMoving||logic.finished)Fail("wrong route must return");
  logic.BuildBridge("P03_BRIDGE_stop");logic.Wake("LION03");yield return new WaitForSeconds(.2f);logic.ResetLocal();if(logic.LionMoving||logic.route!="")Fail("moving reset");
  logic.BuildBridge("P03_BRIDGE_ring");logic.Wake("LION03");limit=Time.time+20;while(!logic.finished&&Time.time<limit)yield return null;if(!logic.finished)Fail("ring route");
  Debug.Log("DAY02_RUNTIME_ACCEPTANCE_PASSED: bridge, wind, bell, wrong-route return, moving reset, completion.");Application.Quit(0);
 }
 void Fail(string reason){Debug.LogError("DAY02_RUNTIME_ACCEPTANCE_FAILED: "+reason);Application.Quit(1);throw new Exception(reason);}
}
