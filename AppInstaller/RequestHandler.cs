using System.Text.Json;

namespace AppInstaller
{
    partial class Program
    {
        public class RequestHandler
        {
            public RequestHandler() { }

            public static async Task<
                Dictionary<string, (string FilePath, string Type)>
            > SendRequestAsync(string RequestType)
            {
                // Create a new HttpClient object and set the base address
                HttpClient client = new HttpClient();
                client.BaseAddress = new Uri("https://www.example.com");
                HttpResponseMessage response = await client.GetAsync("/");
                switch (RequestType)
                {
                    case "programs":
                        response = await client.GetAsync("/programs");
                        break;
                    case "":
                        //TODO: everthing else
                        break;
                }
                // Send a GET request to the URL and store the response

                // Check if the response was successful
                if (response.IsSuccessStatusCode)
                {
                    // Read the content of the response as a string
                    string content = await response.Content.ReadAsStringAsync();
                    Console.WriteLine(content);
                    if (RequestType == "programs")
                    {
                        Dictionary<string, (string, string)>? dictionary =
                            JsonSerializer.Deserialize<Dictionary<string, (string, string)>>(
                                content
                            );
                        if (dictionary != null)
                            return dictionary;
                        else
                        {
                            return new Dictionary<string, (string, string)> { };
                        }
                    }
                    else
                    {
                        return new Dictionary<string, (string, string)> { };
                    }
                }
                else
                {
                    Console.WriteLine("Failed to retrieve content");
                    return new Dictionary<string, (string, string)>
                    {
                        { "Program 1", ("C:\\path\\to\\program1.msi", "msi") },
                        { "Program 2", ("C:\\path\\to\\program2.exe", "exe") },
                        { "Program 3", ("C:\\path\\to\\program3.msi", "msi") },
                        { "Program 4", ("C:\\path\\to\\program4.exe", "exe") },
                        { "Program 5", ("app ID or package family name", "appx") },
                        { "Program 6", ("app ID or package family name", "appx") },
                        { "Program 7", ("app ID or package family name", "appx") },
                        { "Program 8", ("app ID or package family name", "appx") }
                    };
                }
            }
        }
    }
}
