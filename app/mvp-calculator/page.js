import Estimator from "@/modules/MvpEstimator/Estimator";
export const metadata={
 title:"AI MVP Cost Estimator",
 description:"Describe your product idea, answer a few questions and get a preliminary MVP estimate with product scope and realistic budget options from Crash Devils.",
 alternates:{canonical:"/mvp-calculator"},
 openGraph:{title:"AI MVP Cost Estimator | Crash Devils",description:"Get a preliminary scope and MVP starting price tailored to your product idea.",url:"/mvp-calculator",type:"website"}
};
export default function MVPReceipt(){return <Estimator/>;}
