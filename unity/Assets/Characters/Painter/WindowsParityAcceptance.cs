using UnityEngine;
using System;
using System.IO;
using System.Collections;
using System.Reflection;
using System.Linq;

// Exercises production Update, actual layout rules, avatar anchoring and rendered IMGUI pixels.
public class WindowsParityAcceptance:MonoBehaviour {
 [Serializable]class Case{public float x,z;public bool bridge,wind,bell,completed,expected,boundary;public string route;}
 [Serializable]class Fixture{public Case[] cases;}
 Day01Controller logic;PlanarPlayerMotor motor;PainterAvatar avatar;Day3Session session;Renderer robeRenderer;string folder;int checks,boundaryDifferences;float maxHeightError,maxIdleDrift;
 void Fail(string reason){Debug.LogError("WINDOWS_PARITY_FAILED: "+reason);Application.Quit(1);throw new Exception(reason);}
 void Check(bool value,string reason){if(!value)Fail(reason);checks++;}
 void Open(string page){typeof(Day3Session).GetMethod("Open",BindingFlags.NonPublic|BindingFlags.Instance).Invoke(session,new object[]{page});}
 void Height(){maxHeightError=Mathf.Max(maxHeightError,Mathf.Abs(logic.player.position.y-motor.CentreHeight));Check(Mathf.Abs(avatar.transform.position.y)<.001f,"Visual foot origin moved below the ground");Check(robeRenderer.bounds.center.y>.65f&&robeRenderer.bounds.center.y<1.4f,"Actual robe mesh moved below floor during movement/idle");}
 Vector2 ForwardInput(){var f=Vector3.ProjectOnPlane(logic.cameras[logic.ActiveCameraIndex].transform.forward,Vector3.up).normalized;return new Vector2(-f.x,f.z);}
 IEnumerator Start(){if(Array.IndexOf(Environment.GetCommandLineArgs(),"-windowsParityAcceptance")<0)yield break;
  Application.runInBackground=true;Time.captureFramerate=60;
  logic=GetComponent<Day01Controller>();motor=GetComponent<PlanarPlayerMotor>();avatar=FindFirstObjectByType<PainterAvatar>();
  for(int i=0;i<5;i++)yield return null;session=GetComponent<Day3Session>();robeRenderer=avatar.GetComponentsInChildren<Renderer>().First(r=>r.name=="Long_Wrap_Robe");Check(session&&session.CurrentPage=="title","Native title missing");
  folder=Path.GetFullPath(Path.Combine(Application.dataPath,"../../validation/windows-parity"));Directory.CreateDirectory(folder);
  var fixture=JsonUtility.FromJson<Fixture>(Resources.Load<TextAsset>("WindowsParity/navigation").text);
  foreach(var c in fixture.cases){logic.bridge01Built=c.bridge;logic.windAwake=c.wind;logic.bellAwake=c.bell;logic.route=c.route;logic.finished=c.completed;
   if(motor.CanStand(c.x,c.z)!=c.expected){if(c.boundary)boundaryDifferences++;else Fail("Web/native navigation differs at "+c.x+","+c.z+" bridge="+c.bridge+" route="+c.route);}
  }checks+=fixture.cases.Length;logic.bridge01Built=logic.windAwake=logic.bellAwake=logic.finished=false;logic.route="";
  Open("");logic.PlacePlayer(0,0);yield return null;
  for(int i=0;i<180;i++){yield return null;Height();}Check(maxHeightError<.0001f,"Idle root changed ground height");
  motor.replayInput=Vector2.right;Vector3 start=logic.player.position;for(int i=0;i<90;i++){yield return null;Height();}
  Check(Vector3.Distance(start,logic.player.position)>.5f,"Production movement does not move");
  motor.replayInput=Vector2.zero;for(int i=0;i<90;i++)yield return null;
  var pelvis=avatar.GetComponentsInChildren<Transform>().First(t=>t.name=="Painter_Pelvis");float min=pelvis.position.y,max=min;
  for(int i=0;i<240;i++){yield return null;Height();min=Mathf.Min(min,pelvis.position.y);max=Mathf.Max(max,pelvis.position.y);}
  maxIdleDrift=max-min;Check(maxIdleDrift<.006f,"Idle avatar bounces");
  logic.PlacePlayer(0,3.8f);motor.replayInput=ForwardInput();for(int i=0;i<100;i++){yield return null;Height();}
  Check(logic.player.position.z<4.11f,"Player falls into unbuilt first bridge gap");
  logic.BuildBridge("P01_BRIDGE");for(int i=0;i<100;i++){yield return null;Height();}Check(logic.player.position.z>7.5f,"Built bridge cannot be crossed");
  motor.replayInput=Vector2.zero;
  foreach(int rate in new[]{30,60,144}){Time.captureFramerate=rate;logic.PlacePlayer(0,16);logic.InspectCamera(1);motor.replayInput=Vector2.right;for(int i=0;i<rate;i++){yield return null;Height();}motor.replayInput=Vector2.zero;}
  Time.captureFramerate=60;logic.PlacePlayer(0,34);logic.InspectCamera(2);logic.ResetLocal();yield return null;Height();Check(logic.player.position.z==34,"Local reset changes destination");
  File.WriteAllText(Path.Combine(folder,"movement-report.json"),"{\"navigationCases\":"+fixture.cases.Length+",\"boundaryDifferencesWithin0_1mm\":"+boundaryDifferences+",\"maxRootHeightError\":"+maxHeightError.ToString(System.Globalization.CultureInfo.InvariantCulture)+",\"idlePelvisDrift\":"+maxIdleDrift.ToString(System.Globalization.CultureInfo.InvariantCulture)+",\"movementPassed\":true,\"frameRates\":[30,60,144]}");
  Debug.Log("WINDOWS_MOVEMENT_PASSED: web navigation, real Update, gap blocking, bridge crossing, stable idle and resets.");
  logic.PlacePlayer(0,22);logic.InspectCamera(1);
  Check(!session.HasObservation("wind")&&!session.HasObservation("ring"),"Journal starts with unobserved mechanisms");
  Circle(new Vector3(-6,2.8f,22));Open("journal");
  Check(logic.windAwake&&session.HasObservation("wind"),"Successful wind circle must register before immediate journal pause");
  Check(!session.HasObservation("ring"),"Wind circle must not register copper bell");
  yield return Capture("JOURNAL_WIND",new Vector2[0]);Open("");
  Circle(new Vector3(6,2.1f,23));Open("journal");
  Check(logic.bellAwake&&session.HasObservation("ring"),"Successful bell circle must register before immediate journal pause");
  var cards=(System.Collections.Generic.Dictionary<string,Texture2D>)typeof(Day3Session).GetField("cards",BindingFlags.NonPublic|BindingFlags.Instance).GetValue(session);
  Check(cards.ContainsKey("wind")&&cards.ContainsKey("ring")&&cards.ContainsKey("stop"),"All native observation textures are bundled");
  yield return Capture("JOURNAL_OBSERVED",new Vector2[0]);Open("");logic.ResetLocal();
  Check(session.HasObservation("wind")&&session.HasObservation("ring"),"Local reset must preserve observations");
  for(int i=0;i<250;i++)yield return null;
  Check(session.HasObservation("stop"),"Courtyard stop demonstration records its observation");
  Debug.Log("WINDOWS_JOURNAL_PASSED: actual circle submission, immediate pause, separate entries, all card textures, stop demonstration and local reset.");
  yield return CheckGates();
  logic.PlacePlayer(0,0);logic.InspectCamera(0);Open("title");yield return Capture("TITLE",new[]{new Vector2((Screen.width-760)/2+6,(Screen.height-300)/2+6)});Open("");
  var robe=avatar.GetComponentsInChildren<Renderer>().First(r=>r.name=="Long_Wrap_Robe");
  Debug.Log("WINDOWS_AVATAR_BOUNDS: root="+avatar.transform.position+" robe="+robe.bounds+" enabled="+robe.enabled+" active="+robe.gameObject.activeInHierarchy+" camera="+logic.cameras[0].WorldToViewportPoint(robe.bounds.center)+" clip="+robe.sharedMaterial.GetFloat("_PainterGarmentClip"));
  Check(robe.bounds.center.y>.70f&&robe.bounds.center.y<1.3f,"Rendered robe is not above the floor");
  yield return Capture("GAME",new[]{new Vector2(30,30),new Vector2(30,Screen.height-80),new Vector2(Screen.width-252,30)});
  Open("journal");var paused=logic.player.position;motor.replayInput=Vector2.up;for(int i=0;i<30;i++)yield return null;Check(logic.player.position==paused,"Journal does not pause movement");
  yield return Capture("JOURNAL",new[]{new Vector2((Screen.width-760)/2+6,(Screen.height-390)/2+6)});motor.replayInput=Vector2.zero;
  Open("pause");yield return Capture("PAUSE",new[]{new Vector2((Screen.width-760)/2+6,(Screen.height-300)/2+6)});
  File.WriteAllText(Path.Combine(folder,"report.json"),"{\"passed\":"+checks+",\"navigationCases\":"+fixture.cases.Length+",\"maxRootHeightError\":"+maxHeightError.ToString(System.Globalization.CultureInfo.InvariantCulture)+",\"idlePelvisDrift\":"+maxIdleDrift.ToString(System.Globalization.CultureInfo.InvariantCulture)+",\"paperColor\":\"#FFF6E7\",\"frameRates\":[30,60,144],\"journalImmediateCirclePassed\":true,\"gateCollisionPassed\":true}");
  Debug.Log("WINDOWS_PARITY_PASSED: "+checks+" checks; web navigation, grounded real Update, stable idle, modal pause, exact paper UI pixels.");Application.Quit(0);
 }
 Vector2 WorldInput(Vector3 dir){var f=Vector3.ProjectOnPlane(logic.cameras[logic.ActiveCameraIndex].transform.forward,Vector3.up).normalized;var r=new Vector3(f.z,0,-f.x);return new Vector2(Vector3.Dot(dir,r),Vector3.Dot(dir,f));}
 IEnumerator Drive(float x,float z,Vector3 dir,int frames){logic.PlacePlayer(x,z);motor.replayInput=WorldInput(dir);for(int i=0;i<frames;i++){yield return null;Height();Check(motor.CanStand(logic.player.position.x,logic.player.position.z),"Movement enters gate solid");}motor.replayInput=Vector2.zero;}
 IEnumerator CheckGates(){
  var data=JsonUtility.FromJson<PlanarPlayerMotor.Layout>(motor.layout.text);var art=FindFirstObjectByType<Day02ArtDriver>();
  foreach(bool open in new[]{false,true}){
   logic.windAwake=logic.bellAwake=open;
   foreach(var s in data.architectureColliders)if(s.sourceNode.StartsWith("ArchedDoorLeaf")&&motor.GateSolidActive(s)){
    logic.InspectCamera(s.gate=="SC02_ExitGate"?1:0);art.Apply(Time.time,0);
    // Inactive cutaway objects still contain the shared mesh; compare its local bounds transformed to world.
    var root=art.transform.Find("Visual_"+s.gate);var filter=root.GetComponentsInChildren<MeshFilter>(true).First(f=>f.name==s.sourceNode);var b=filter.sharedMesh.bounds;
    Vector3 min=Vector3.one*float.PositiveInfinity,max=Vector3.one*float.NegativeInfinity;
    for(int i=0;i<8;i++){var p=filter.transform.TransformPoint(b.center+Vector3.Scale(b.extents,new Vector3((i&1)==0?-1:1,(i&2)==0?-1:1,(i&4)==0?-1:1)));min=Vector3.Min(min,p);max=Vector3.Max(max,p);}
    Check(Mathf.Abs((min.x+max.x)/2-s.pos[0])<.025f&&Mathf.Abs((min.z+max.z)/2-s.pos[2])<.025f,"Door leaf collision does not match native mesh: "+s.id+" native="+min+".."+max);
   }
  }
  logic.windAwake=logic.bellAwake=true;logic.InspectCamera(0);
  foreach(float side in new[]{-1f,1f}){
   yield return Drive(side*3,8.5f,Vector3.forward,100);Check(logic.player.position.z<10.9f,"Front approach enters exit gate masonry");
   yield return Drive(side*3,16,Vector3.back,100);Check(logic.player.position.z>13.8f,"Rear approach enters exit gate masonry");
   yield return Drive(0,12.4f,Vector3.right*side,90);Check(Mathf.Abs(logic.player.position.x)<1.96f,"Lateral approach enters gate jamb or open leaf");
   yield return Drive(0,10.5f,new Vector3(side,0,1).normalized,100);Check(motor.CanStand(logic.player.position.x,logic.player.position.z),"Diagonal movement clips gate");
  }
  logic.InspectCamera(1);logic.windAwake=logic.bellAwake=false;
  yield return Drive(0,29,Vector3.forward,110);Check(logic.player.position.z<31.68f,"Closed courtyard leaf can be entered");
  logic.windAwake=logic.bellAwake=true;motor.replayInput=WorldInput(Vector3.forward);for(int i=0;i<75;i++){yield return null;Height();}motor.replayInput=Vector2.zero;Check(logic.player.position.z>34,"Open courtyard gate remains blocked");
  logic.InspectCamera(0);yield return Drive(0,9.5f,Vector3.forward,110);Check(logic.player.position.z>15,"Centre of open arch cannot be traversed");
  yield return Drive(0,12.4f,Vector3.right,90);yield return Capture("GATE_CLEARANCE",new Vector2[0]);
  File.WriteAllText(Path.Combine(folder,"gate-report.json"),"{\"passed\":true,\"modelDerivedSolids\":"+data.architectureColliders.Length+",\"clearance\":0.42,\"nativeLeafBoundsVerified\":true,\"frontRearLateralDiagonalMovement\":true,\"openClosedPassage\":true}");
  Debug.Log("WINDOWS_GATE_COLLISION_PASSED: native geometry bounds, front/rear/lateral/diagonal approach, closed leaf and open passage.");
 }
 void Circle(Vector3 world){
  var stroke=(System.Collections.Generic.List<Vector2>)typeof(Day01Controller).GetField("stroke",BindingFlags.NonPublic|BindingFlags.Instance).GetValue(logic);stroke.Clear();
  Vector2 centre=logic.cameras[logic.ActiveCameraIndex].WorldToScreenPoint(world);
  for(int i=0;i<=32;i++){float a=i*Mathf.PI*2/32;stroke.Add(centre+new Vector2(Mathf.Cos(a),Mathf.Sin(a))*55);}
  typeof(Day01Controller).GetMethod("SubmitStroke",BindingFlags.NonPublic|BindingFlags.Instance).Invoke(logic,null);stroke.Clear();
 }
 IEnumerator Capture(string name,Vector2[] points){yield return new WaitForEndOfFrame();var image=ScreenCapture.CaptureScreenshotAsTexture();
  File.WriteAllBytes(Path.Combine(folder,name+".png"),image.EncodeToPNG());
  foreach(var p in points){Color32 c=image.GetPixel((int)p.x,Screen.height-(int)p.y-1);Check(Mathf.Abs(c.r-255)<=3&&Mathf.Abs(c.g-246)<=3&&Mathf.Abs(c.b-231)<=3,name+" background is not browser ivory: "+c);}
  File.WriteAllBytes(Path.Combine(folder,name+".png"),image.EncodeToPNG());Destroy(image);
 }
}
