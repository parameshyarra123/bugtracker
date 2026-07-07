import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const port = 5000;
const dataDir = path.join("data");
const filePath = path.join(dataDir, "bugs.json");

await fs.mkdir(dataDir, {recursive:true});
try{
    await fs.access(filePath);

}catch{
    await fs.writeFile(filePath, JSON.stringify([]));
}

const server = http.createServer(async (req,res) => {
    const parsedUrl = new URL(req.url, `http://localhost:${port}`);
    const pathname = parsedUrl.pathname;

    const headers = {
        "Content-Type":"application/json",
        "Access-Control-Allow-Origin":'*',
        "Access-Control-Allow-Methods":"GET,POST,PATCH,OPTIONS",
        "Access-Control-Allow-Headers":"Content-Type"
    };

    if(req.method === "OPTIONS") {
        res.writeHead(200,headers);
        res.end();
        return;

    }

    if(pathname === "/api/bugs" && req.method === "GET") {
        const fileContent = await fs.readFile(filePath, "utf8");
        res.writeHead(200, headers);
        res.end(fileContent);
    }
    else if(pathname === "/api/bugs" && req.method === "POST") {
        let body = "";
        req.on("data", chunk => {body+=chunk.toString();});
        req.on("end",async () => {
            try {
                const {title,description, priority} = JSON.parse(body);
                if(!title || !description) {
                    res.writeHead(400,headers);
                    res.end(JSON.stringify({error: "Missing parameters"}));
                    return;
                } 
                const fileContent = await fs.readFile(filePath, "utf8");
                const bugs = JSON.parse(fileContent);

                const newBug = {
                    id: crypto.randomBytes(3).toString("hex").toUpperCase(),
                    title,
                    description,
                    priority: priority || "Low",
                    status: "Open"
                };
                bugs.unshift(newBug);
                await fs.writeFile(filePath, JSON.stringify(bugs, null, 2));

                res.writeHead(201, headers);
                res.end(JSON.stringify(newBug));
            }catch {
                res.writeHead(400,headers);
                res.end(JSON.stringify({error:"invalid data"}));
            }
        });
    }
    else if (pathname.startsWith("/api/bugs/") && req.method === "PATCH") {
        const id = pathname.split("/")[3]; 
        
        const fileContent = await fs.readFile(filePath, "utf8");
        let bugs = JSON.parse(fileContent);

        let itemFound = false;
        bugs = bugs.map(bug => {
            if (bug.id === id) {
                bug.status = bug.status === "Open" ? "Resolved" : "Open";
                itemFound = true;
            }
            return bug;
        });

        if (!itemFound) {
            res.writeHead(404, headers);
            res.end(JSON.stringify({ error: "Ticket index ID not found" }));
            return;
        }

        await fs.writeFile(filePath, JSON.stringify(bugs, null, 2));
        res.writeHead(200, headers);
        res.end(JSON.stringify({ success: true }));
    }
    
    else {
        res.writeHead(404, headers);
        res.end(JSON.stringify({error:"Route not found"}));
    }
    
});
server.listen(port, () => {
        console.log(` running at http://localhost:${port}`);
    });