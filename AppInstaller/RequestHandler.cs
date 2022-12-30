using System.Text.Json;

namespace AppInstaller
{
    partial class Program
    {
        public class RequestHandler
        {
            private HttpResponseMessage response;

            public RequestHandler() { }

            public static async Task<Dictionary<int, (string, string, string)>> SendRequestAsync(
                string RequestType
            )
            {
                // Create a new HttpClient object and set the base address
                HttpClient client = new HttpClient();
                client.BaseAddress = new Uri("http://88.99.1.37:4032/api/");
                string getstring;
                if (RequestType == "apps")
                {
                    getstring = "apps";
                }
                else
                {
                    getstring = "/";
                }
                // Send a GET request to the URL and store the response
                HttpResponseMessage response = await client.GetAsync(getstring);
                Console.WriteLine(response);
                Console.WriteLine(response.IsSuccessStatusCode);
                // Check if the response was successful
                if (response.IsSuccessStatusCode)
                {
                    // Read the content of the response as a string
                    string content = await response.Content.ReadAsStringAsync();
                    Console.WriteLine(content);
                    JsonDocument doc = JsonDocument.Parse(content);
                    JsonElement root = doc.RootElement;
                    // Get the value of the "apps" element
                    JsonElement apps = root.GetProperty("apps");
                    Dictionary<int, (string, string, string)> dict =
                        new Dictionary<int, (string, string, string)>();

                    // Add the contents of the "apps" element back to the root element
                    foreach (JsonElement app in apps.EnumerateArray())
                    {
                        // Get the value of the "id" element
                        JsonElement id = app.GetProperty("id");
                        // Get the value of the "name" element
                        JsonElement name = app.GetProperty("name");
                        // Get the value of the "type" element
                        JsonElement type = app.GetProperty("type");
                        // Get the value of the "download" element
                        JsonElement download = app.GetProperty("download");
                        //add the array to the dictionary
                        dict.Add(
                            int.Parse(id.GetString()),
                            (name.GetString(), type.GetString(), download.GetString())
                        );
                    }
                    return dict;
                }
                else
                {
                    Console.WriteLine("Failed to retrieve content");
                    return null;
                }
            }
        }
    }
}
