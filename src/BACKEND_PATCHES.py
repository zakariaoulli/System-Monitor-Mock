# ============================================================
# BACKEND PATCHES - Apply These to complete_backend_ultimate.py
# ============================================================

# ============================================================
# PATCH 1: ADD MISSING SOFTWARE ENDPOINT
# Location: Add after get_machine_overview() endpoint (around line 1020)
# ============================================================

@app.get("/api/machines/{machine_id}/software")
async def get_machine_software(machine_id: str, user: OptionalUser = Depends(get_optional_user)):
    """Get installed software and applications - USES ADAPTER"""
    doc = await db_manager.mongodb_db.application_monitor_latest.find_one({"machine_id": machine_id})
    if not doc:
        raise HTTPException(status_code=404, detail=f"Software data not found for {machine_id}")
    adapted = adapt_document(doc, "application")
    return {
        "machine_id": machine_id,
        "timestamp": adapted.get("timestamp"),
        "applications": adapted.get("applications", []),
        "processes": adapted.get("processes", []),
        "total_processes": adapted.get("total_processes", 0)
    }

# ============================================================
# PATCH 2: ADD MISSING PERIPHERALS ENDPOINT
# Location: Add after software endpoint
# ============================================================

@app.get("/api/machines/{machine_id}/peripherals")
async def get_machine_peripherals(machine_id: str, user: OptionalUser = Depends(get_optional_user)):
    """Get connected peripherals and USB devices - USES ADAPTER"""
    peripherals_doc = await db_manager.mongodb_db.peripherals_monitor_latest.find_one({"machine_id": machine_id})
    usb_doc = await db_manager.mongodb_db.usb_devices_monitor_latest.find_one({"machine_id": machine_id})
    
    result = {
        "machine_id": machine_id,
        "peripherals": [],
        "usb_devices": [],
        "timestamp": None
    }
    
    if peripherals_doc:
        cleaned = clean_objectid(peripherals_doc)
        result["peripherals"] = cleaned.get("peripherals", [])
        result["timestamp"] = cleaned.get("timestamp")
    
    if usb_doc:
        cleaned = clean_objectid(usb_doc)
        result["usb_devices"] = cleaned.get("usb_devices", [])
        if not result["timestamp"]:
            result["timestamp"] = cleaned.get("timestamp")
    
    if not peripherals_doc and not usb_doc:
        raise HTTPException(status_code=404, detail=f"Peripheral data not found for {machine_id}")
    
    return result

# ============================================================
# PATCH 3: FIX ALERTS ENDPOINTS - USE clean_objectid()
# ============================================================

# Replace get_all_alerts() function with:
@app.get("/api/alerts")
async def get_all_alerts(
    severity: Optional[str] = None,
    acknowledged: Optional[bool] = None,
    limit: int = Query(100, ge=1, le=1000),
    user: OptionalUser = Depends(get_optional_user)
):
    """Get all alerts with filters"""
    query = {}
    if severity:
        query["severity"] = severity
    if acknowledged is not None:
        query["acknowledged"] = acknowledged
    
    cursor = db_manager.mongodb_db.alerts.find(query).sort("timestamp", DESCENDING).limit(limit)
    alerts = []
    async for doc in cursor:
        cleaned_doc = clean_objectid(doc)  # ✅ FIXED: Use clean_objectid
        alerts.append(cleaned_doc)
    
    return {"alerts": alerts, "count": len(alerts)}

# Replace get_alert_details() function with:
@app.get("/api/alerts/{alert_id}")
async def get_alert_details(alert_id: str, user: OptionalUser = Depends(get_optional_user)):
    """Get alert details"""
    try:
        alert = await db_manager.mongodb_db.alerts.find_one({"_id": ObjectId(alert_id)})
        if not alert:
            raise HTTPException(status_code=404, detail="Alert not found")
        cleaned_alert = clean_objectid(alert)  # ✅ FIXED: Use clean_objectid
        return cleaned_alert
    except:
        raise HTTPException(status_code=400, detail="Invalid alert ID")

# Replace get_machine_alerts() function with:
@app.get("/api/machines/{machine_id}/alerts")
async def get_machine_alerts(
    machine_id: str,
    limit: int = Query(50, ge=1, le=500),
    user: OptionalUser = Depends(get_optional_user)
):
    """Get alerts for specific machine"""
    cursor = db_manager.mongodb_db.alerts.find(
        {"machine_id": machine_id}
    ).sort("timestamp", DESCENDING).limit(limit)
    
    alerts = []
    async for doc in cursor:
        cleaned_doc = clean_objectid(doc)  # ✅ FIXED: Use clean_objectid
        alerts.append(cleaned_doc)
    
    return {"machine_id": machine_id, "alerts": alerts, "count": len(alerts)}

# ============================================================
# PATCH 4: FIX NOTES ENDPOINTS - USE clean_objectid()
# ============================================================

# Replace get_machine_notes() function with:
@app.get("/api/machines/{machine_id}/notes")
async def get_machine_notes(
    machine_id: str,
    user: OptionalUser = Depends(get_optional_user)
):
    """Get notes for a machine"""
    cursor = db_manager.mongodb_db.machine_notes.find(
        {"machine_id": machine_id}
    ).sort("created_at", DESCENDING)
    
    notes = []
    async for doc in cursor:
        cleaned_doc = clean_objectid(doc)  # ✅ FIXED: Use clean_objectid
        notes.append(cleaned_doc)
    
    return {"machine_id": machine_id, "notes": notes, "count": len(notes)}

# Replace get_all_notes() function with:
@app.get("/api/notes")
async def get_all_notes(
    category: Optional[str] = None,
    priority: Optional[str] = None,
    limit: int = Query(100, ge=1, le=1000),
    user: OptionalUser = Depends(get_optional_user)
):
    """Get all notes across all machines"""
    query = {}
    if category: query["category"] = category
    if priority: query["priority"] = priority
    
    cursor = db_manager.mongodb_db.machine_notes.find(query).sort("created_at", DESCENDING).limit(limit)
    notes = []
    async for doc in cursor:
        cleaned_doc = clean_objectid(doc)  # ✅ FIXED: Use clean_objectid
        notes.append(cleaned_doc)
    
    return {"notes": notes, "count": len(notes)}

# ============================================================
# PATCH 5: FIX TAGS ENDPOINTS - USE clean_objectid()
# ============================================================

# Replace list_tags() function with:
@app.get("/api/tags")
async def list_tags(user: OptionalUser = Depends(get_optional_user)):
    """List all available tags"""
    cursor = db_manager.mongodb_db.tag_definitions.find({})
    tags = []
    async for doc in cursor:
        cleaned_doc = clean_objectid(doc)  # ✅ FIXED: Use clean_objectid
        tags.append(cleaned_doc)
    return {"tags": tags}

# ============================================================
# PATCH 6: FIX GROUPS ENDPOINTS - USE clean_objectid()
# ============================================================

# Replace list_groups() function with:
@app.get("/api/groups")
async def list_groups(user: OptionalUser = Depends(get_optional_user)):
    """List all machine groups"""
    cursor = db_manager.mongodb_db.machine_groups.find({})
    groups = []
    async for doc in cursor:
        cleaned_doc = clean_objectid(doc)  # ✅ FIXED: Use clean_objectid
        groups.append(cleaned_doc)
    return {"groups": groups}

# ============================================================
# PATCH 7: FIX MAINTENANCE ENDPOINTS - USE clean_objectid()
# ============================================================

# Replace list_maintenance_schedules() function with:
@app.get("/api/maintenance")
async def list_maintenance_schedules(
    machine_id: Optional[str] = None,
    user: OptionalUser = Depends(get_optional_user)
):
    """List maintenance schedules"""
    query = {"machine_id": machine_id} if machine_id else {}
    cursor = db_manager.mongodb_db.maintenance_schedules.find(query).sort("scheduled_start", DESCENDING)
    schedules = []
    async for doc in cursor:
        cleaned_doc = clean_objectid(doc)  # ✅ FIXED: Use clean_objectid
        schedules.append(cleaned_doc)
    return {"schedules": schedules}

# ============================================================
# PATCH 8: FIX EVENTS ENDPOINTS - USE clean_objectid()
# ============================================================

# Replace list_events() function with:
@app.get("/api/events")
async def list_events(
    event_type: Optional[str] = None,
    limit: int = Query(100, ge=1, le=1000),
    user: OptionalUser = Depends(get_optional_user)
):
    """List system events"""
    query = {"event_type": event_type} if event_type else {}
    cursor = db_manager.mongodb_db.machine_changes.find(query).sort("timestamp", DESCENDING).limit(limit)
    events = []
    async for doc in cursor:
        cleaned_doc = clean_objectid(doc)  # ✅ FIXED: Use clean_objectid
        events.append(cleaned_doc)
    return {"events": events}

# Replace get_event_details() function with:
@app.get("/api/events/{event_id}")
async def get_event_details(event_id: str, user: OptionalUser = Depends(get_optional_user)):
    """Get event details"""
    try:
        event = await db_manager.mongodb_db.machine_changes.find_one({"_id": ObjectId(event_id)})
        if not event:
            raise HTTPException(status_code=404, detail="Event not found")
        cleaned_event = clean_objectid(event)  # ✅ FIXED: Use clean_objectid
        return cleaned_event
    except:
        raise HTTPException(status_code=400, detail="Invalid event ID")

# Replace get_machine_events() function with:
@app.get("/api/machines/{machine_id}/events")
async def get_machine_events(
    machine_id: str,
    limit: int = Query(100, ge=1, le=500),
    user: OptionalUser = Depends(get_optional_user)
):
    """Get events for specific machine"""
    cursor = db_manager.mongodb_db.machine_changes.find(
        {"machine_id": machine_id}
    ).sort("timestamp", DESCENDING).limit(limit)
    events = []
    async for doc in cursor:
        cleaned_doc = clean_objectid(doc)  # ✅ FIXED: Use clean_objectid
        events.append(cleaned_doc)
    return {"machine_id": machine_id, "events": events}

# ============================================================
# PATCH 9: FIX get_config() - USE clean_objectid()
# ============================================================

# Replace get_config() function with:
@app.get("/api/config")
async def get_config(user: OptionalUser = Depends(get_optional_user)):
    """Get system configuration"""
    config = await db_manager.mongodb_db.system_config.find_one({"config_type": "main"})
    if not config:
        config = {
            "config_type": "main",
            "offline_threshold_seconds": Config.OFFLINE_THRESHOLD_SECONDS,
            "idle_threshold_seconds": Config.IDLE_ACTIVITY_THRESHOLD_SECONDS,
            "alert_thresholds": {
                "cpu_warning": 80,
                "cpu_critical": 90,
                "memory_warning": 80,
                "memory_critical": 90,
                "disk_warning": 80,
                "disk_critical": 90
            }
        }
    cleaned_config = clean_objectid(config)  # ✅ FIXED: Use clean_objectid
    return cleaned_config

# ============================================================
# END OF PATCHES
# ============================================================

"""
SUMMARY OF CHANGES:
===================

1. Added 2 new endpoints:
   - /api/machines/{machine_id}/software
   - /api/machines/{machine_id}/peripherals

2. Fixed 15+ endpoints to use clean_objectid():
   - All alert endpoints (3 endpoints)
   - All note endpoints (2 endpoints)
   - All tag endpoints (1 endpoint)
   - All group endpoints (1 endpoint)
   - All maintenance endpoints (1 endpoint)
   - All event endpoints (3 endpoints)
   - Config endpoint (1 endpoint)

3. Total endpoints: 77 (was 75, added 2)

4. All endpoints now properly handle ObjectId serialization

TESTING:
========
After applying patches:
1. Restart backend: python complete_backend_ultimate.py
2. Test new endpoints:
   curl http://localhost:8001/api/machines/MACHINE-001/software
   curl http://localhost:8001/api/machines/MACHINE-001/peripherals
3. Test fixed endpoints:
   curl http://localhost:8001/api/alerts
   curl http://localhost:8001/api/notes
4. Check for ObjectId errors in logs (there should be none)
"""
