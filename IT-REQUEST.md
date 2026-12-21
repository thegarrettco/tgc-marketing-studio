# Request: read-only photo access for the TGC Marketing Studio

**What it's for.** The Marketing Studio (our internal tool for making on-brand social posts,
flyers and decks) pulls community and corporate photography from the **Marketing** SharePoint
site so people don't have to download and re-upload photos. It needs **read-only** access to
that one site. It never writes, deletes or shares anything, and it only serves images from two
folders:

- `Marketing > 03 Residential > Communities` (each community's Photography folder)
- `Marketing > 01 Corporate > Photos_Videos > Photography`

The connection runs in our Cloudflare Worker (server side). Nothing is exposed in the web page.

---

## Steps for an Entra ID / SharePoint admin (about 15 minutes)

### 1. Register the app
Microsoft Entra admin center > **Applications > App registrations > New registration**
- Name: `TGC Marketing Studio - Photo Bank`
- Supported account types: **Accounts in this organizational directory only**
- Redirect URI: leave blank

Note the **Application (client) ID** and the **Directory (tenant) ID** on the Overview page.

### 2. Create a client secret
**Certificates & secrets > New client secret**, with an expiry that matches your policy (for example 24 months).
Copy the **Value** right away. Please put a renewal reminder on the calendar.

### 3. Add the permission (least privilege)
**API permissions > Add a permission > Microsoft Graph > Application permissions > `Sites.Selected`**,
then **Grant admin consent**.

`Sites.Selected` gives the app access to **no** sites until step 4 grants one.

### 4. Grant read access to the Marketing site only
Site ID (Marketing):
```
thegarrettco2.sharepoint.com,4311054f-9d4f-4e02-afcb-1660ffb37448,b2f5637b-350c-488f-9aa9-0b4ff192a0ad
```

**Option A: PnP PowerShell**
```powershell
Connect-PnPOnline -Url https://thegarrettco2.sharepoint.com/sites/Marketing -Interactive -ClientId <your PnP admin app id>
Grant-PnPAzureADAppSitePermission -AppId <Photo Bank client ID> -DisplayName "TGC Marketing Studio - Photo Bank" -Site https://thegarrettco2.sharepoint.com/sites/Marketing -Permissions Read
```

**Option B: Microsoft Graph** (called by an admin app that has `Sites.FullControl.All`)
```http
POST https://graph.microsoft.com/v1.0/sites/thegarrettco2.sharepoint.com,4311054f-9d4f-4e02-afcb-1660ffb37448,b2f5637b-350c-488f-9aa9-0b4ff192a0ad/permissions
Content-Type: application/json

{
  "roles": ["read"],
  "grantedToIdentities": [{ "application": { "id": "<Photo Bank client ID>", "displayName": "TGC Marketing Studio - Photo Bank" } }]
}
```

*Simpler but broader alternative:* the application permission `Sites.Read.All` (read access to all
SharePoint sites) instead of steps 3 and 4. The Worker still only serves the two photo folders,
but `Sites.Selected` is the recommended least-privilege option.

### 5. Hand-off
The Studio owner needs three values: **tenant ID**, **client ID** and the **client secret**.
Please share the secret through a secure channel (not plain email or Teams), or enter it directly
in Cloudflare (see below).

---

## Steps for the Studio owner (after IT is done)

1. In Cloudflare, open the Worker, click **Edit code**, paste the latest `worker/worker.js`, and click **Deploy**.
2. In the Worker's **Settings > Variables and Secrets**, add:

   | Type | Name | Value |
   |---|---|---|
   | Variable | `MS_TENANT_ID` | Directory (tenant) ID |
   | Variable | `MS_CLIENT_ID` | Application (client) ID |
   | **Secret** | `MS_CLIENT_SECRET` | The client secret value |

   Click **Deploy**.
3. Open `https://<worker-url>/health`. It should show `"photoBank": true`.
4. Reload the Studio. **Photo bank** buttons list the communities, and Claude starts adding photos automatically.

Optional variables if folders ever move: `COMMUNITIES_PATH` (default `03 Residential/Communities`),
`CORPORATE_PATH` (default `01 Corporate/Photos_Videos/Photography`) and `PHOTO_DRIVE_ID`.
