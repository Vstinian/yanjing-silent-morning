using UnityEngine;
using System.Collections.Generic;

// Hierarchical, distance-driven gait; no changes to player collision or puzzle rules.
public class PainterAvatar : MonoBehaviour {
 public Day01Controller logic; public Transform model;
 readonly Dictionary<string,Transform> joints=new Dictionary<string,Transform>();
 readonly Dictionary<string,Quaternion> rotation=new Dictionary<string,Quaternion>();
 readonly Dictionary<string,Vector3> position=new Dictionary<string,Vector3>();
 readonly Dictionary<string,Vector3> axisX=new Dictionary<string,Vector3>(),axisY=new Dictionary<string,Vector3>(),axisZ=new Dictionary<string,Vector3>();
 class Cloth {public Mesh mesh;public Vector3[] bind,canonical,work;public Matrix4x4 deltaToLocal;public bool scarf;}
 readonly List<Cloth> cloth=new List<Cloth>();
 readonly List<Material> legMaterials=new List<Material>();
 Vector3 last; float yaw=180,phase,walk,pen;bool ready;
 public bool Ready=>ready;public float WalkWeight=>walk;public float PenWeight=>pen;public float Heading=>yaw;
 void Start(){Initialize();}
 public void Initialize(){if(ready||!logic||!model)return;
  foreach(var t in model.GetComponentsInChildren<Transform>(true))if(t.name.StartsWith("Painter_")&&t.name!="Painter_Model"){
   joints[t.name]=t;rotation[t.name]=t.localRotation;position[t.name]=t.localPosition;
   axisX[t.name]=t.parent.InverseTransformDirection(transform.right);axisY[t.name]=t.parent.InverseTransformDirection(transform.up);axisZ[t.name]=t.parent.InverseTransformDirection(transform.forward);
  }
  foreach(var filter in model.GetComponentsInChildren<MeshFilter>()){
   var parent=filter.transform.parent;if(!parent||!(parent.name=="Painter_Body"||parent.name=="Painter_Scarf"))continue;
   if(!filter.sharedMesh.isReadable){Debug.LogError("Painter cloth mesh must be imported with Read/Write enabled");continue;}
   var mesh=filter.mesh;mesh.MarkDynamic();var bind=mesh.vertices;var canonical=new Vector3[bind.Length];
   var origin=transform.InverseTransformPoint(parent.position);
   for(int i=0;i<bind.Length;i++)canonical[i]=transform.InverseTransformPoint(filter.transform.TransformPoint(bind[i]))-origin;
   cloth.Add(new Cloth{mesh=mesh,bind=bind,canonical=canonical,work=new Vector3[bind.Length],scarf=parent.name=="Painter_Scarf",deltaToLocal=filter.transform.worldToLocalMatrix*transform.localToWorldMatrix});
  }
  foreach(var r in model.GetComponentsInChildren<Renderer>())if(System.Array.Exists(r.sharedMaterials,m=>m.GetFloat("_PainterGarmentClip")>.5f))legMaterials.AddRange(r.materials);
  last=logic.player.position;ready=joints.Count==16;transform.rotation=Quaternion.Euler(0,yaw,0);
 }
 void Pose(string name,float x=0,float roll=0,float lift=0,float shift=0,float twist=0){
  var t=joints[name];var parent=t.parent;var restWorld=parent.rotation*rotation[name];
  t.rotation=Quaternion.AngleAxis(-x*Mathf.Rad2Deg,parent.TransformDirection(axisX[name]))*
   Quaternion.AngleAxis(-twist*Mathf.Rad2Deg,parent.TransformDirection(axisY[name]))*
   Quaternion.AngleAxis(roll*Mathf.Rad2Deg,parent.TransformDirection(axisZ[name]))*restWorld;
  t.localPosition=position[name]+axisY[name]*lift+axisX[name]*shift;
 }
 struct Leg {public float hip,knee,foot;}
 static float Smooth(float t){return t*t*(3-2*t);}
 static Leg SolveLeg(float phase,float drop){
  float u=Mathf.Repeat(phase/(Mathf.PI*2),1),forward,lift,pitch;
  if(u<.62f){float t=u/.62f;forward=.29f-.58f*t;lift=0;pitch=t<.18f?.15f*(1-t/.18f):t>.76f?-.30f*Smooth((t-.76f)/.24f):0;}
  else{float t=(u-.62f)/.38f;forward=-.29f+.58f*Smooth(t);lift=.10f*Mathf.Pow(Mathf.Sin(Mathf.PI*t),1.25f);pitch=-.30f+.45f*Smooth(t);}
  float ankle=.13f*Mathf.Cos(pitch)+Mathf.Max(0,Mathf.Sin(pitch)*.08f,-Mathf.Sin(pitch)*.17f)+lift;
  float down=.94f+drop-ankle,d=Mathf.Clamp(Mathf.Sqrt(down*down+forward*forward),.10f,.8095f),a=Mathf.Acos(Mathf.Clamp(d/.81f,-1,1));
  float hip=Mathf.Atan2(forward,down)+a,knee=-2*a;return new Leg{hip=hip,knee=knee,foot=pitch-hip-knee};
 }
 void LateUpdate(){if(!ready)Initialize();if(!ready)return;if(logic.SessionLocked){last=logic.player.position;return;}
  Vector3 delta=logic.player.position-last;last=logic.player.position;delta.y=0;float distance=delta.magnitude,dt=Mathf.Min(Time.deltaTime,.05f);
  if(distance>.0001f&&distance<1)yaw=Mathf.LerpAngle(yaw,Mathf.Atan2(delta.x,delta.z)*Mathf.Rad2Deg,1-Mathf.Exp(-dt*12));else distance=0;
  phase+=distance*3.6f;walk=Mathf.Lerp(walk,distance>.0001f?1:0,1-Mathf.Exp(-dt*12));pen=Mathf.Lerp(pen,logic.BrushMode?1:0,1-Mathf.Exp(-dt*10));
  transform.rotation=Quaternion.Euler(0,yaw,0);float s=Mathf.Cos(phase),drop=-.055f+Mathf.Abs(Mathf.Sin(phase))*.008f,w=walk,p=pen;
  var left=SolveLeg(phase,drop);var right=SolveLeg(phase+Mathf.PI,drop);
  Pose("Painter_Pelvis",roll:Mathf.Sin(phase)*.012f*w,lift:drop*w,shift:-s*.012f*w,twist:s*.035f*w);
  Pose("Painter_Body",x:.025f*w,roll:-Mathf.Sin(phase)*.02f*w,lift:Mathf.Sin(Time.time*1.6f)*.002f*(1-w),twist:-s*.055f*w);
  Pose("Painter_Head",x:p*.07f-.015f*w,roll:Mathf.Sin(phase)*.008f*w,twist:s*.016f*w);
  Pose("Painter_Arm_L",-s*.20f*w*(1-p),-.018f);Pose("Painter_Arm_R",s*.18f*w*(1-p)+p*.70f,.018f);
  Pose("Painter_Elbow_L",.06f+(.08f+Mathf.Max(0,s)*.14f)*w);Pose("Painter_Elbow_R",.06f+(.08f+Mathf.Max(0,-s)*.14f)*w*(1-p)+p*.55f);
  Pose("Painter_Wrist_R",-.05f+p*(-.32f+(logic.StrokeActive?Mathf.Sin(Time.time*4.5f)*.035f:0)));
  Pose("Painter_Leg_L",left.hip*w);Pose("Painter_Knee_L",left.knee*w);Pose("Painter_Foot_L",left.foot*w);
  Pose("Painter_Leg_R",right.hip*w);Pose("Painter_Knee_R",right.knee*w);Pose("Painter_Foot_R",right.foot*w);
  Pose("Painter_Scarf",.018f+Mathf.Sin(phase-.7f)*.023f*w,Mathf.Sin(phase-.4f)*.018f*w);
  Pose("Painter_Bag",Mathf.Sin(phase-.6f)*.035f*w,Mathf.Sin(phase-.6f)*.045f*w);
  Vector3 normal=transform.right*.081f+Vector3.up-transform.forward*.0845f;var hem=new Vector4(normal.x,normal.y,normal.z,-Vector3.Dot(normal,transform.position)-.487f-drop*w);
  foreach(var mat in legMaterials)mat.SetVector("_PainterHemPlane",hem);
  foreach(var c in cloth){for(int i=0;i<c.bind.Length;i++){
    var q=c.canonical[i];float f=c.scarf?Mathf.Clamp01(-q.y/.3f):Mathf.Clamp01((-q.y-.16f)/.53f);
    var offset=c.scarf?new Vector3(Mathf.Sin(phase-.9f)*.015f*w*f,0,-Mathf.Sin(phase-.4f)*.014f*w*f):new Vector3(Mathf.Sin(phase-.7f)*.009f*w*f*f,0,(-Mathf.Sin(phase)*(float)System.Math.Tanh(q.x*14)*.035f+(float)System.Math.Tanh(q.z*25)*.06f)*w*f*f);
    c.work[i]=c.bind[i]+c.deltaToLocal.MultiplyVector(offset);
   }c.mesh.vertices=c.work;c.mesh.RecalculateBounds();}
 }
}
