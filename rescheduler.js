require("dotenv").config();
const axios = require("axios");

const DEPOT_API = "http://20.207.122.201/evaluation-service/depots";
const VEHICLE_API = "http://20.207.122.201/evaluation-service/vehicles";

async function getAuthToken()
{
    try{
        const res = await axios.post(
            "http://20.207.122.201/evaluation-service/auth",
            {
                email: "mn9486@srmist.edu.in",
name: "manisi nikhil",
mobileNo: "9685439989",
githubUsername: "NIKHIL-14238",
rollNo: "RA2311003030202",
accessCode: "QkbpxH"
            },
            {
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        console.log("TOKEN RECEIVED");
        return res.data.accessToken;

    }
    catch(err)
    {
        console.error("auth error :", err.response?.data || err.message);
        return null;
    }
}


    
    

async function fetchData()
{
    try{
        const token = await getAuthToken();
        if(!token)
        {
            console.error("Failed to get auth token.");
            return {depots : [] , vehicles : []};
        }
        const headers = {
            Authorization : `Bearer ${token}`,
        };
        const [depotsRes , vehiclesRes] = await Promise.all([
            axios.get(DEPOT_API,{headers}),
            axios.get(VEHICLE_API,{headers}),
        ]);

        console.log(" api Data fetched");

        return {
            depots: depotsRes.data.depots || [],
            vehicles : vehiclesRes.data.vehicles || [],
        };
    }
    catch(error)
    {
        console.error("API FETCH ERROR :",error.message);
        return {depots : [] , vehicles : []};
    }
}

function knapsack(tasks,capacity)
{
    const n  = tasks.length;
    const dp = Array.from ({length : n+1},()=>Array(capacity+1).fill(0));

    for(let i=1 ;i<=n;i++)
    {
        const {Duration,Impact} = tasks[i-1];
        for(let w=0;w<=capacity;w++)
        {
            if(Duration <=w)
            {
                dp[i][w] = Math.max(
                    Impact +dp[i-1][w-Duration],
                    dp[i-1][w]

                );
            }
            else{
                dp[i][w] = dp[i-1][w];
            }
        }
    }


    let w = capacity;
    const selectedTasks = [];

    for(let i=n;i>0;i--)
    {
        if(dp[i][w]!==dp[i-1][w])
        {
            selectedTasks.push(tasks[i-1]);
            w-=tasks[i-1].Duration;
        }
    }
    return {
        maxImpact : dp[n][capacity],
        selectedTasks : selectedTasks.reverse(),
    };
}

async function runScheduler()
{
    console.log("Running vehicle  Maintenance Scheduler ...\n");

    const { depots,vehicles} = await fetchData();

    if(!depots.length || !vehicles.length)
    {
        console.log("No data recieved .check API or token.");
        return;
    }
    for(const depot of depots)
    {
        const capacity  = depot.MechanicHours|| depot.MechamicHours || 0;

        if(!capacity)
        {
            console.warn(`Skipping Depot ${depot.ID} (No capacity)`);
            continue;
        }

        const result = knapsack(vehicles,capacity);

        console.log("==================================");
        console.log(`Depot ID : ${depot.ID}`);
        console.log(`Capacity : ${capacity}`);
        console.log(`Max Impact : ${result.maxImpact}`);
        console.log("Selected Tasks :");

        result.selectedTasks.forEach((task)=>{
            console.log(
                `TaskID : ${task.TaskID} | Duration :${task.Duration} | Impact : ${task.Impact}`
                );
        });

        console.log("=================================\n");

    }
}
runScheduler();

