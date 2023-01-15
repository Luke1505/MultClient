using System.Text.Json;

namespace AppInstaller
{
    public class RequestHandler
    {
        public static async Task<
            Dictionary<string, (string Name, string Type, string Link)>
        > SendRequestAsync(string RequestType, string? RequestID = null)
        {
            // Create a new HttpClient object and set the base address
            HttpClient client = new HttpClient();
            client.BaseAddress = new Uri("http://88.99.1.37:4032/api/");
            string getstring;
            if (RequestType == "apps")
            {
                getstring = "apps";
            }
            else if (RequestType == "apps/id")
            {
                getstring = "apps/" + RequestID;
            }
            else
            {
                getstring = "/";
            }
            // Send a GET request to the URL and store the response
            HttpResponseMessage response = await client.GetAsync(getstring);
            // Check if the response was successful
            if (response.IsSuccessStatusCode)
            {
                // Read the content of the response as a string
                string content = await response.Content.ReadAsStringAsync();
                JsonDocument doc = JsonDocument.Parse(content);
                JsonElement root = doc.RootElement;
                // Get the value of the "apps" element
                JsonElement apps = root.GetProperty("data");
                Dictionary<string, (string Name, string Type, string Link)> dict =
                    new Dictionary<string, (string Name, string Type, string Link)>();

                 // Get the value of the "id" element
                 JsonElement id = apps.GetProperty("id");
                 // Get the value of the "name" element
                 JsonElement name = apps.GetProperty("name");
                 // Get the value of the "type" element
                 JsonElement type = apps.GetProperty("type");
                 // Get the value of the "download" element
                 JsonElement download = apps.GetProperty("download");
                 //add the array to the dictionary
                 dict.Add(
                     id.ToString(),
                        (name.ToString(), type.ToString(), download.ToString())
                    );
               
                return dict;
            }
            else
            {
                var msg = new Message(null, null);
                msg.Send();
                return new Dictionary<string, (string Name, string Type, string Link)>();
            }
        }
    }
}
