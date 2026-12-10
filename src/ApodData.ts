import axios, { AxiosResponse, AxiosRequestConfig, AxiosError } from "axios";
import { LoggerInterface } from "./Logger";

export interface ApodJsonData {
    date?: string;
    media_type?: string;
    explanation?: string;
    hdurl?: string;
    title?: string;
    url?: string;
    post_id?: number;
    permalink?: string;
    basic_html?: string;
    basic_html_url?: string;
    alt?: string;
}

export class ApodData {
    private logger: LoggerInterface;
    private baseUrl: string;

    constructor(logger: LoggerInterface) {
        this.logger = logger;
        this.baseUrl = process.env.APOD_BASE_URL || "https://science.nasa.gov/wp-json/wp/v2/apod-basic";
    }    

    public async getApodData(apiKey: string): Promise<ApodJsonData | null> { 
        const url = `${this.baseUrl}?api_key=${apiKey}`;

        this.logger.verbose(`ApodData: Getting APOD data from: ${url}`);

        // Response structure from new WordPress backend:
        // The API returns an array with one object containing:
        // {
        //     "date": "2021-09-08",
        //     "post_id": 12345,
        //     "title": "The Deep Sky Toward Andromeda",
        //     "permalink": "https://science.nasa.gov/image-article/...",
        //     "media_type": "image",
        //     "explanation": "What surrounds the Andromeda galaxy? ...",
        //     "url": "https://science.nasa.gov/image-article/...",
        //     "hdurl": "https://assets.science.nasa.gov/...",
        //     "basic_html": "<!doctype html>...",
        //     "basic_html_url": "https://science.nasa.gov/wp-content/...",
        //     "alt": "Description for accessibility"
        // }
        
        let apodJson: ApodJsonData | null = null;

        const options: AxiosRequestConfig = {
            headers: {
                "Content-Encoding": "gzip"
            },
            timeout: 20000
        };

        const startTime = new Date();
        await axios.get(url, options)
            .then((response: AxiosResponse) => {
                if (typeof process.env.TRACK_GET_TIMES !== "undefined" ) {
                    this.logger.info(`ApodData: GET TIME: ${new Date().getTime() - startTime.getTime()}ms`);
                }
                
                // Handle array response - take the first element
                if (Array.isArray(response.data) && response.data.length > 0) {
                    apodJson = response.data[0] as ApodJsonData;
                } else {
                    apodJson = response.data as ApodJsonData;
                }
            })
            .catch((error: AxiosError) => {
                this.logger.warn(`ApodData: GET error: ${error}`);
            }); 

        return apodJson;
    }
}