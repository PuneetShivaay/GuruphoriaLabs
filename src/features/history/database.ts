import Dexie from "dexie";

export const db = new Dexie("GuruphoriaLabs");
db.version(1).stores({ profiles: "id" });
db.version(2).stores({ experiments: "id, scope" });
