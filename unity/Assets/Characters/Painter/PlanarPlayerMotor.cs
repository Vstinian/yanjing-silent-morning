using UnityEngine;
using System;

// The puzzle is a level plane. Match preview.js validGround/blocked and per-axis motion.
// The existing controller remains for legacy tools; production planar motion never applies gravity.
public class PlanarPlayerMotor : MonoBehaviour {
 [Serializable] public class Item {public string id,type,route;public float[] pos,size;public bool collider=true,node,bridge;}
 [Serializable] public class Solid {public string id,gate,sourceNode,condition;public float[] pos,size;public float padding;}
 [Serializable] public class Layout {public Item[] objects;public Solid[] architectureColliders;public string[] architectureReplaces;}
 public TextAsset layout;
 public Day01Controller logic;
 [NonSerialized] public Vector2 replayInput;
 Item[] items;Solid[] solids;string[] replaced;float centreHeight;bool replay;
 public float CentreHeight=>centreHeight;
 public Vector2 CurrentInput=>replay?replayInput:new Vector2((Input.GetKey(KeyCode.D)?1:0)-(Input.GetKey(KeyCode.A)?1:0),(Input.GetKey(KeyCode.W)?1:0)-(Input.GetKey(KeyCode.S)?1:0));
 public void Initialize(Day01Controller owner){
  logic=owner;if(items==null){if(!layout)throw new InvalidOperationException("Planar player layout missing");var data=JsonUtility.FromJson<Layout>(layout.text);items=data.objects;solids=data.architectureColliders??new Solid[0];replaced=data.architectureReplaces??new string[0];}
  centreHeight=(logic.controller.height*.5f-logic.controller.center.y)*Mathf.Abs(logic.player.lossyScale.y);
  replay=Array.IndexOf(Environment.GetCommandLineArgs(),"-windowsParityAcceptance")>=0;
  SnapToPlane();
 }
 bool Visible(Item o){if(o.bridge)return o.id=="P01_BRIDGE"?logic.bridge01Built:o.route==logic.route;
  if(o.id=="GATE02_Door")return !(logic.windAwake&&logic.bellAwake);if(o.id=="GATE03_Door")return !logic.finished;return true;}
 public bool ValidGround(float x,float z){foreach(var o in items)if(o.type=="cube"&&(o.id.Contains("Floor")||o.id.Contains("Pier")||(o.bridge&&Visible(o)))&&Mathf.Abs(x-o.pos[0])<=o.size[0]/2+.1f&&Mathf.Abs(z-o.pos[2])<=o.size[2]/2+.1f)return true;return false;}
 public bool GateSolidActive(Solid s)=>s.condition=="courtOpen"?logic.windAwake&&logic.bellAwake:s.condition=="courtClosed"?!(logic.windAwake&&logic.bellAwake):true;
 public bool Blocked(float x,float z){
  foreach(var s in solids)if(GateSolidActive(s)&&Mathf.Abs(x-s.pos[0])<s.size[0]/2+s.padding&&Mathf.Abs(z-s.pos[2])<s.size[2]/2+s.padding)return true;
  foreach(var o in items)if(Array.IndexOf(replaced,o.id)<0&&o.type=="cube"&&o.collider&&!o.bridge&&!o.node&&o.pos[1]-o.size[1]/2<1.6f&&o.pos[1]+o.size[1]/2>.4f&&Visible(o)&&Mathf.Abs(x-o.pos[0])<o.size[0]/2+.24f&&Mathf.Abs(z-o.pos[2])<o.size[2]/2+.24f)return true;return false;
 }
 public bool CanStand(float x,float z)=>ValidGround(x,z)&&!Blocked(x,z);
 public void SnapToPlane(){if(!logic||!logic.player)return;var p=logic.player.position;p.y=centreHeight;logic.player.position=p;}
 public void Teleport(float x,float z){bool enabled=logic.controller.enabled;logic.controller.enabled=false;logic.player.position=new Vector3(x,centreHeight,z);logic.controller.enabled=enabled;Physics.SyncTransforms();}
 public void Step(Vector2 input,float dt){
  if(items==null)Initialize(logic);
  SnapToPlane();if(logic.BrushMode||input.sqrMagnitude<.000001f||dt<=0)return;
  var camera=logic.cameras[logic.ActiveCameraIndex];var f=Vector3.ProjectOnPlane(camera.transform.forward,Vector3.up).normalized;
  var r=new Vector3(f.z,0,-f.x);var direction=(f*input.y+r*input.x).normalized;
  var p=logic.player.position;float speed=3.5f*Mathf.Min(dt,.05f),x=p.x+direction.x*speed,z=p.z+direction.z*speed;
  if(CanStand(x,p.z))p.x=x;
  if(!(p.z<32&&z>=32&&!logic.StopObserved)&&CanStand(p.x,z))p.z=z;
  p.y=centreHeight;logic.player.position=p;
 }
}
